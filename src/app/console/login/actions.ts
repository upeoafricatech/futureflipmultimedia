"use server";

import { protectionRequired } from "@/lib/turnstile";
import { z } from "zod";
import { headers } from "next/headers";
import { STAFF_ACCESS_DENIED } from "@/lib/constants";
import { rateLimit } from "@/lib/notify";

import { isStaffEmail } from "@/lib/staff-email";

export async function guardStaffEmail(email: string) {
  if (!isStaffEmail(email)) {
    return { ok: false as const, message: STAFF_ACCESS_DENIED };
  }
  return { ok: true as const };
}

export async function guardAuthAttempt(token: string) {
  const h = await headers();
  const ip =
    h.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    h.get("x-real-ip") ||
    "local";
  if (!rateLimit(`auth:${ip}`, 12, 10 * 60 * 1000)) {
    return {
      ok: false as const,
      message: "Too many attempts. Wait a moment, then try again.",
    };
  }
  if (
    !z.string().max(2048).safeParse(token).success ||
    (protectionRequired() && token.length === 0)
  ) {
    return {
      ok: false as const,
      message: "Complete the verification check before continuing.",
    };
  }
  return { ok: true as const };
}
