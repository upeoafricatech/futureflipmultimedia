import { z } from "zod";
export const slot = z.object({
  id: z.uuid(),
  classId: z.uuid(),
  title: z.string(),
  host: z.boolean().nullable(),
  hostName: z.string(),
  start: z.iso.datetime({ offset: true }),
  end: z.iso.datetime({ offset: true }),
  status: z.enum(["scheduled", "live", "ended", "cancelled", "unavailable"]),
  primary: z.boolean(),
  opened: z.boolean(),
  synced: z.string().nullable(),
  seconds: z.number(),
  attendance: z.array(z.object({ name: z.string(), seconds: z.number() })),
});
export type Slot = z.infer<typeof slot>;
export const schedule = z.array(slot);
export const booking = z.object({
  course: z.uuid(),
  title: z.string().trim().min(1).max(150),
  start: z.iso.datetime(),
  minutes: z.coerce.number().int().min(5).max(240),
  count: z.coerce.number().int().min(1).max(12),
});
export const permit = z.object({
  person: z.uuid(),
  name: z.string(),
  start: z.number(),
  end: z.number(),
  capacity: z.number().nullable(),
});
export function duration(n: number) {
  return Math.floor(n / 60) + "m " + (n % 60) + "s";
}
export const liveLink = (course: string) =>
  "/dashboard/classes?session=" + course + "&tab=live";
