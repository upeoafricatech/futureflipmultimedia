"use server";
import { requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { pushEndpoint } from "@/lib/push-endpoint";
import { z } from "zod";
export async function channels(input: unknown) {
  const member = await requireUser("/dashboard/profile");
  const data = z
    .object({
      endpoint: pushEndpoint.optional(),
      push: z.boolean().optional(),
      email: z.boolean().optional(),
    })
    .parse(input);
  const db = await createClient();
  if (data.email !== undefined) {
    const { error } = await db
      .from("reminder_channels")
      .upsert({ member_id: member.sub, email: data.email });
    if (error) throw Error("Preferences unavailable");
  }
  if (data.endpoint && data.push !== undefined) {
    const devices = db.from("reminder_devices");
    const { error } = data.push
      ? await devices.insert({ endpoint: data.endpoint })
      : await devices.delete().eq("endpoint", data.endpoint);
    if (error && error.code !== "23505") throw Error("Device unavailable");
  }
  const email = await db
    .from("reminder_channels")
    .select("email")
    .maybeSingle();
  const device = data.endpoint
    ? await db
        .from("reminder_devices")
        .select("endpoint")
        .eq("endpoint", data.endpoint)
        .maybeSingle()
    : null;
  if (email.error || device?.error || (data.push && !device?.data))
    throw Error("Preferences unavailable");
  const ready =
    (process.env.REMINDER_SECRET?.length ?? 0) >= 32 &&
    !!process.env.SUPABASE_SECRET_KEY;
  return {
    email: !!email.data?.email,
    push: !!device?.data,
    available: ready && !!process.env.RESEND_API_KEY,
    key:
      ready && process.env.VAPID_PRIVATE_KEY
        ? (process.env.VAPID_PUBLIC_KEY ?? "")
        : "",
  };
}
