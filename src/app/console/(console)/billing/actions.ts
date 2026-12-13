"use server";

import { z } from "zod";

import { revalidatePath } from "next/cache";
import { getStaff } from "@/lib/cms";
import { saveBillingMethod } from "@/lib/billing";

const field = z.string().trim().max(200);
const billing = z.discriminatedUnion("id", [
  z.strictObject({
    id: z.literal("paypal"),
    enabled: z.boolean(),
    publicConfig: z.strictObject({
      mode: z.enum(["sandbox", "live"]),
      client_id: field,
    }),
    secrets: z.strictObject({ secret: z.string().trim().max(4096).optional() }),
  }),
  z.strictObject({
    id: z.literal("bank"),
    enabled: z.boolean(),
    publicConfig: z.strictObject({
      bank_name: field,
      account_name: field,
      account_number: field,
      branch: field,
      swift: field,
      note: z.string().trim().max(1000),
    }),
    secrets: z.strictObject({}),
  }),
]);

export async function saveBilling(input: {
  id: string;
  enabled: boolean;
  publicConfig: Record<string, string>;
  secrets: Record<string, string>;
}) {
  const staff = await getStaff();
  if (!staff || staff.role !== "owner")
    return { ok: false as const, error: "Only the owner can change billing." };
  const parsed = billing.safeParse(input);
  if (!parsed.success)
    return { ok: false as const, error: "Check the submitted fields." };
  const saved = await saveBillingMethod(parsed.data);
  if (!saved.ok)
    return { ok: false as const, error: "Unable to save billing settings." };
  revalidatePath("/console/billing");
  return { ok: true as const };
}
