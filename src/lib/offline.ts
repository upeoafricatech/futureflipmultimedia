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

export type Gateways = {
  mode: "live" | "sandbox";
  monime: boolean;
  orange: boolean;
};
export type Online = boolean | Gateways | null;
export function hosted(
  method?: string | null,
): method is "Monime" | "Orange Web" {
  return method === "Monime" || method === "Orange Web";
}
export function gatewayName(method: string) {
  return method === "Orange Web" ? "Orange Money" : method;
}
export function onlineMethods(online: Online) {
  if (!online) return [];
  if (online === true) return ["Monime"];
  return [
    ...(online.orange ? ["Orange Web"] : []),
    ...(online.monime ? ["Monime"] : []),
  ];
}
export function paymentOptions(
  online: Online,
  offline: Offline,
  legacy = false,
) {
  return [
    ...onlineMethods(online),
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
