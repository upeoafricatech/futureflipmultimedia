"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getStaff } from "@/lib/cms";
import { modes } from "@/lib/monime";
import { gateway, saveGateway } from "@/lib/ticket-gateway";

const field = z.string().trim().max(4096);
const settings = z.object({
  mode: modes,
  enabled: z.boolean(),
  space: field,
  token: field,
  secret: field,
});

export async function saveMonime(input: unknown) {
  if ((await getStaff())?.role !== "owner")
    return "Only owners can change payment settings.";
  const parsed = settings.safeParse(input);
  if (!parsed.success)
    return "Check the selected environment and credential lengths.";
  const { mode, enabled, ...values } = parsed.data;
  const error = await saveGateway(mode, enabled, values);
  if (!error) revalidatePath("/console/billing");
  return error;
}

export async function revealMonime(input: unknown) {
  if ((await getStaff())?.role !== "owner") return null;
  const parsed = z
    .object({ mode: modes, key: z.enum(["space", "token", "secret"]) })
    .safeParse(input);
  if (!parsed.success) return null;
  const config = await gateway(parsed.data.mode);
  return config?.stored ? (config.keys?.[parsed.data.key] ?? null) : null;
}
