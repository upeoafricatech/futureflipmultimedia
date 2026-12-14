import "server-only";
import { cache } from "react";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { transactions, receiptCode } from "./customer-payments";
const schema = z.array(
  z.object({
    id: z.uuid(),
    code: receiptCode,
    title: z.string(),
    status: transactions.element.shape.status,
    reason: z.string().nullable(),
    unread: z.boolean(),
    stamp: z.string(),
  }),
);
// The learning inbox already covers class payment updates.
export const paymentInbox = cache(async () => {
  const { data } = await (await createClient()).rpc("payment_notifications");
  return schema.safeParse(data).data ?? null;
});
