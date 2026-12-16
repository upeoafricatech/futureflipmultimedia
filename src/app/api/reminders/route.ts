import { getVapidHeaders } from "web-push";
import { timingSafeEqual } from "node:crypto";
import { createAdminClient } from "@/lib/supabase/admin";
import { pushEndpoint } from "@/lib/push-endpoint";
import { sendHtml } from "@/lib/notify";
import { sessionTime } from "@/lib/programmes";
import { company } from "@/lib/content";
import { z } from "zod";
const jobs = z.array(
  z.object({
    id: z.uuid(),
    email: z.boolean(),
    destination: z.string(),
    starts: z.string(),
    kind: z.enum(["class", "event", "vote"]),
  }),
);
// Empty push payloads keep all member data on the authenticated schedule.
async function alertDevice(endpoint: string) {
  const url = pushEndpoint.parse(endpoint);
  const pub = process.env.VAPID_PUBLIC_KEY!;
  const { Authorization } = getVapidHeaders(
    new URL(url).origin,
    company.domain,
    pub,
    process.env.VAPID_PRIVATE_KEY!,
    "aes128gcm",
  );
  return fetch(url, {
    method: "POST",
    headers: {
      Authorization,
      TTL: "60",
    },
    redirect: "error",
    signal: AbortSignal.timeout(6000),
  });
}
export async function POST(request: Request) {
  const secret = process.env.REMINDER_SECRET;
  const auth = Buffer.from(request.headers.get("authorization") ?? "");
  const expected = Buffer.from("Bearer " + secret);
  if (
    !secret ||
    secret.length < 32 ||
    auth.length !== expected.length ||
    !timingSafeEqual(auth, expected)
  )
    return new Response(null, { status: 401 });
  const db = createAdminClient();
  const { data, error } = await db.rpc("claim_reminders", {
    p_email: !!process.env.RESEND_API_KEY,
    p_push: !!process.env.VAPID_PUBLIC_KEY && !!process.env.VAPID_PRIVATE_KEY,
  });
  if (error) return new Response(null, { status: 503 });
  const results = await Promise.allSettled(
    jobs.parse(data).map(async (job) => {
      let gone = false;
      if (Date.parse(job.starts) <= Date.now()) return;
      if (job.email) {
        const subject = "Your FutureFlip reminder";
        const body =
          {
            vote: "Voting closes",
            class: "Your class starts",
            event: "Your event starts",
          }[job.kind] +
          " at " +
          sessionTime(job.starts) +
          ". Manage reminders in My schedule or turn off schedule emails under Preferences.";
        const sent = await sendHtml({
          to: job.destination,
          subject,
          heading: subject,
          preview: body,
          body,
          buttonLabel: "My schedule",
          buttonUrl: company.domain + "/dashboard/schedule",
          idempotencyKey: job.id,
        });
        if (sent.error) throw Error("Email failed");
      } else {
        const result = await alertDevice(job.destination);
        gone = [404, 410].includes(result.status);
        if (!result.ok && !gone) throw Error("Push failed");
      }
      const saved = await db.rpc("finish_reminder", {
        p_id: job.id,
        p_gone: gone,
      });
      if (saved.error) throw Error("Update failed");
    }),
  );
  const failed = results.filter((r) => r.status === "rejected").length;
  return Response.json(
    { processed: results.length, failed },
    { status: failed ? 502 : 200 },
  );
}
