import "server-only";
import { createHmac } from "node:crypto";
import { cookies } from "next/headers";
import { z } from "zod";
import { formsService } from "./verified-forms";
import { escapeHtml, sendHtml } from "./notify";
import { ticketReference } from "./tickets";

export const guestCookie = "ff-guest-access";
export function digest(value: string) {
  return createHmac("sha256", process.env.SUPABASE_SECRET_KEY!)
    .update("guest:v1:" + value)
    .digest("hex");
}
export async function sessionDigest() {
  const value = (await cookies()).get(guestCookie)?.value;
  return value ? digest(value) : null;
}
export function guestDB() {
  const db = formsService();
  if (!db) throw Error("Guest access unavailable");
  return db;
}
const base = z.object({
  id: z.uuid(),
  holder: z.string(),
  title: z.string(),
  tier: z.string(),
  price: z.number(),
  starts: z.string(),
  ends: z.string().nullable(),
  venue: z.string().nullable(),
  issued: z.string().nullable(),
});
const history = z.object({
  email: z
    .email()
    .transform((address) =>
      address.endsWith("@guest.invalid") ? null : address,
    ),
  samples: z.array(base),
  tickets: z.array(
    base.extend({
      state: z.enum(["issued", "review", "used", "rejected", "pending"]),
      preview: z.boolean().optional(),
      listed: z.boolean(),
      slug: z.string().nullable(),
      tierId: z.uuid(),
      cancelled: z.boolean(),
      voided: z.boolean().optional(),
      checked: z.string().nullable().optional(),
    }),
  ),
  votes: z.array(
    z.object({
      round: z.uuid(),
      pick: z.uuid(),
      method: z.string().nullable().optional(),
      created: z.string(),
      title: z.string(),
      artist: z.string(),
      status: z.enum([
        "counted",
        "pending",
        "rejected",
        "refunded",
        "unfulfilled",
      ]),
    }),
  ),
});
export type GuestHistory = z.infer<typeof history>;
export async function guestHistory() {
  const token = await sessionDigest();
  if (!token) return null;
  const { data, error } = await guestDB().rpc("guest_history", { token });
  if (error) throw Error("Unable to load guest records");
  return data ? history.parse(data) : null;
}

export async function notifyGuest(
  kind: "ticket" | "demo" | "vote",
  item: string,
) {
  try {
    const { data, error } = await guestDB().rpc("guest_notice", { kind, item });
    if (error || !data) return false;
    const { email, title, status } = z
      .object({
        email: z.email(),
        title: z.string(),
        status: z.enum([
          "issued",
          "demo",
          "review",
          "pending",
          "rejected",
          "counted",
        ]),
      })
      .parse(data);
    if (email.endsWith("@guest.invalid")) return true;
    const heading = {
      issued: "Your ticket is ready",
      demo: "Your demo ticket is ready",
      review: "Ticket payment under review",
      pending: "Vote payment under review",
      rejected: "Payment declined",
      counted: "Your vote was counted",
    }[status];
    const link = new URL(
      kind === "vote" ? "/guest" : "/guest?order=" + ticketReference(item),
      process.env.NEXT_PUBLIC_SITE_URL ||
        "https://www.futureflipmultimedia.com",
    ).href;
    const detail = kind === "vote" ? "" : " · " + ticketReference(item);
    const note =
      status === "demo"
        ? "Demo only. No charge or admission."
        : status === "review" || status === "pending"
          ? "We’ll email you when staff finish checking your payment."
          : status === "issued"
            ? "Open your ticket to download or print it."
            : "";
    const sent = await sendHtml({
      to: email,
      subject: heading,
      heading,
      preview: heading,
      body:
        escapeHtml(title + detail) +
        "<br />" +
        note +
        "<br />Verify this email to view your tickets and votes at " +
        escapeHtml(link),
      buttonLabel: "View tickets and votes",
      buttonUrl: link,
    });
    return !!sent.id;
  } catch {
    return false;
  }
}
