import { z } from "zod";
import { modes, checkoutId } from "@/lib/monime";
import { receiptCode } from "@/lib/customer-payments";
export const operationInput = z.discriminatedUnion("action", [
  z.object({ action: z.literal("test"), target: modes }),
  z.object({ action: z.literal("check"), target: z.uuid() }),
  z.object({
    action: z.literal("receipt"),
    target: receiptCode,
    revision: z.int().nonnegative(),
  }),
]);
export type OperationInput = z.infer<typeof operationInput>;
export const job = z.object({
  id: z.uuid(),
  session: checkoutId.nullable(),
  email: z.string().nullable(),
  mode: modes.nullable(),
});
const outcome = z.object({ stamp: z.string(), result: z.string() });
const item = z.object({
  id: z.uuid(),
  created_at: z.string(),
  session_id: checkoutId.nullable(),
  code: receiptCode.nullable(),
  title: z.string().nullable(),
  state: z.string().nullable(),
  attempt: z.uuid().nullish(),
  kind: z.string().optional(),
  minor: z.int().optional(),
  resolved_at: z.string().nullish(),
  last_check: outcome.nullish(),
  event_id: z.string().nullish(),
  event_name: z.string().nullish(),
  result: z.string().optional(),
  repeated: z.boolean().optional(),
});
export const monitorReport = z.object({
  pending: z.int(),
  exceptions: z.int(),
  failed: z.int(),
  last: z.string().nullable(),
  test: outcome.nullable(),
  rows: z.array(item),
});
export const operations = z.record(
  receiptCode,
  z.object({
    attempt: z.uuid().nullable(),
    session: checkoutId.nullable(),
    state: z.string().nullable(),
    mode: modes.nullable(),
    resolved: z.string().nullable(),
    history: z.array(
      z.object({
        created_at: z.string(),
        category: z.string(),
        actor_email: z.string().nullable(),
        result: z.string(),
      }),
    ),
  }),
);
export type Operations = z.infer<typeof operations>;
export function formatStamp(iso: string) {
  return (
    new Date(iso).toLocaleString("en-GB", {
      timeZone: "Africa/Freetown",
      dateStyle: "medium",
      timeStyle: "medium",
    }) + " GMT"
  );
}
