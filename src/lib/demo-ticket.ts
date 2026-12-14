import "server-only";
import { cookies } from "next/headers";
import {
  createCipheriv,
  createDecipheriv,
  hkdfSync,
  randomBytes,
} from "node:crypto";
import { z } from "zod";

const sample = z.object({
  id: z.uuid(),
  owner: z.string(),
  slug: z.string().regex(/^[a-z0-9-]+$/),
  event: z.uuid(),
  tier: z.uuid(),
  title: z.string(),
  category: z.string(),
  holder: z.string().max(80),
  price: z.number(),
  issued: z.iso.datetime(),
});
type Sample = z.infer<typeof sample>;
const lifetime = 86400;
const cookieName = (owner: string) =>
  owner === "guest" ? "ff-guest-demo" : "ff-member-demo";

// A demo never creates an order or consumes inventory. Keep just the latest
// sample for this browser, separate from real admission and billing credentials.
function demoKey() {
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!key) throw Error("Demo storage unavailable");
  return Buffer.from(
    hkdfSync("sha256", key, "futureflip", "ticket-demo-v1", 32),
  );
}
export async function storeDemo(value: Sample) {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", demoKey(), iv);
  const data = Buffer.concat([
    cipher.update(JSON.stringify(sample.parse(value)), "utf8"),
    cipher.final(),
  ]);
  const encoded = Buffer.concat([iv, cipher.getAuthTag(), data]).toString(
    "base64url",
  );
  if (encoded.length > 3700) throw Error("Sample too large");
  (await cookies()).set(cookieName(value.owner), encoded, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: lifetime,
  });
}
export async function latestDemo(owner: string) {
  const token = (await cookies()).get(cookieName(owner))?.value;
  if (!token) return null;
  try {
    const raw = Buffer.from(token, "base64url");
    const cipher = createDecipheriv(
      "aes-256-gcm",
      demoKey(),
      raw.subarray(0, 12),
    );
    cipher.setAuthTag(raw.subarray(12, 28));
    const record = sample.parse(
      JSON.parse(
        Buffer.concat([
          cipher.update(raw.subarray(28)),
          cipher.final(),
        ]).toString("utf8"),
      ),
    );
    return record.owner === owner &&
      Date.parse(record.issued) + lifetime * 1000 > Date.now()
      ? record
      : null;
  } catch {
    return null;
  }
}
