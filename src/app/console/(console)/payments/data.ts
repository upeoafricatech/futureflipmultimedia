import { cache } from "react";
import "server-only";
import { createClient } from "@/lib/console-supabase/server";
import { report, type Filters } from "./model";
export async function loadPayments(filter: Filters, page: number, offset = 0) {
  const { data, error } = await (
    await createClient()
  ).rpc("finance_list", { p_filter: { ...filter, offset }, p_page: page });
  if (error) return null;
  return report.safeParse(data).data ?? null;
}
export const canReview = cache(
  async () => !!(await (await createClient()).rpc("can_review_payments")).data,
);
