import { z } from "zod";
import { methods } from "./voting";

export const offlineDraft = z.record(
  z.enum(methods),
  z
    .object({
      enabled: z.boolean(),
      instructions: z.string().trim().max(600),
    })
    .refine((m) => !m.enabled || m.instructions.length > 0),
);
export const publishedOptions = z.partialRecord(
  z.enum(methods),
  z.string().trim().min(1).max(600),
);
export type Offline = z.infer<typeof publishedOptions> | null;

export function paymentOptions(
  online: boolean,
  offline: Offline,
  legacy = false,
) {
  return [
    ...(online ? ["Monime"] : []),
    ...methods.filter(
      (m) => offline?.[m] || (offline === null && legacy && !online),
    ),
  ];
}
export function paymentNote(
  offline: Offline,
  method: string,
  fallback: string,
) {
  const key = methods.find((m) => m === method);
  return key ? (offline?.[key] ?? fallback) : fallback;
}
