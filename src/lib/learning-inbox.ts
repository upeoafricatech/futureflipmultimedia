import "server-only";
import { cache } from "react";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
export const labels = {
  confirmed: "Place confirmed",
  pending: "Payment due",
  submitted: "Payment under review",
  rejected: "Payment needs attention",
  waitlisted: "On the waitlist",
  cancelled: "Registration cancelled",
  refunded: "Payment refunded",
  resource: "New class material",
  scheduled: "Scheduled session",
  soon: "Starting soon",
  live: "Live now",
  cancelled_session: "Session cancelled",
};
const schema = z.array(
  z.object({
    id: z.string().regex(/^[0-9a-f]{32}$/),
    course: z.uuid(),
    title: z.string(),
    kind: z.enum(Object.keys(labels) as (keyof typeof labels)[]),
    stamp: z.string(),
    starts: z.string().nullable(),
    unread: z.boolean(),
  }),
);
export const learningInbox = cache(async () => {
  const db = await createClient();
  const { data } = await db.rpc("learning_updates");
  return schema.safeParse(data).data ?? null;
});
