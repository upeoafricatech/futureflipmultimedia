import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { requireSupabasePublicEnv } from "./env";

type Stage = "link" | "session";
function signature(stage: Stage, value: string, until: string) {
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!key) throw Error("Missing recovery signing key");
  return createHmac("sha256", key)
    .update(JSON.stringify(["ff-password", stage, value, until]))
    .digest("hex");
}
// A normal login, editable redirect URL or client-supplied action state cannot grant reset access.
export async function grantRecovery(stage: Stage, value: string) {
  const jar = await cookies();
  const maxAge = stage === "session" ? 600 : 3600;
  const until = String(Date.now() + maxAge * 1000);
  jar.set("ff-reset-" + stage, until + "." + signature(stage, value, until), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge,
  });
}
export async function hasRecovery(stage: Stage, value?: string) {
  const [until, mac] = (
    (await cookies()).get("ff-reset-" + stage)?.value ?? ""
  ).split(".");
  if (
    !value ||
    !/^\d+$/.test(until) ||
    Number(until) <= Date.now() ||
    !/^[a-f0-9]{64}$/.test(mac ?? "")
  )
    return false;
  return timingSafeEqual(
    Buffer.from(mac),
    Buffer.from(signature(stage, value, until)),
  );
}
export async function clearRecovery(stage: Stage) {
  (await cookies()).delete("ff-reset-" + stage);
}
export async function resetVerifier() {
  const project = new URL(requireSupabasePublicEnv().url).hostname.split(
    ".",
  )[0];
  return (await cookies()).get("sb-" + project + "-auth-token-code-verifier")
    ?.value;
}
