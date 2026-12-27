"use server";
import { manualTicketEnabled } from "@/lib/events";
import { beginHosted } from "@/lib/ticket-gateway";
import { randomBytes, randomInt, randomUUID } from "node:crypto";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getClaims } from "@/lib/auth";
import {
  guestCookie,
  guestHistory,
  digest,
  sessionDigest,
  guestDB,
  notifyGuest,
} from "@/lib/guest";
import { sendHtml, rateLimit } from "@/lib/notify";
import { formVerified } from "@/lib/turnstile";
import { paymentMethods, ticketReference } from "@/lib/tickets";
import { ballotInput } from "@/lib/voting";

export async function startBrowser(_: string, form: FormData) {
  if (await getClaims()) return "Use your member dashboard to continue.";
  if (!(await formVerified(form.get("challenge"), "guest")))
    return "Complete the security check.";
  try {
    if (await guestHistory()) return "";
    const value = randomBytes(32).toString("hex");
    const request = await headers();
    const ip =
      request.get("x-real-ip") ||
      request.get("x-forwarded-for")?.split(",")[0] ||
      "unknown";
    const { data, error } = await guestDB().rpc("guest_access", {
      p_action: "browser",
      p: { session: digest(value), bucket: digest("browser:" + ip) },
    });
    if (error || data !== true)
      return "Unable to start guest access. Please try again later.";
    (await cookies()).set(guestCookie, value, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 365 * 86400,
    });
    return "";
  } catch {
    return "Guest access is unavailable. Please try again later.";
  }
}

export async function access(_: { id: string; error: string }, form: FormData) {
  const fail = (error: string, id = "") => ({ error, id });
  const id = form.get("id");
  try {
    if (id) {
      const check = z
        .object({ id: z.uuid(), code: z.string().regex(/^\d{8}$/) })
        .safeParse(Object.fromEntries(form));
      if (!check.success)
        return fail("Enter the eight digits from your email.", String(id));
      const value = randomBytes(32).toString("hex");
      const { data } = await guestDB().rpc("guest_access", {
        p_action: "verify",
        p: {
          id,
          code: digest(id + ":" + check.data.code),
          session: digest(value),
        },
      });
      if (data === false)
        return fail(
          "Guest access is unavailable for this email. Please contact support.",
        );
      if (!data)
        return fail(
          "Invalid or expired code. Try again or request a new code.",
          check.data.id,
        );
      (await cookies()).set(guestCookie, value, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: 3600,
      });
      return fail("");
    }
    const parsed = z
      .string()
      .trim()
      .toLowerCase()
      .pipe(z.email().max(254))
      .safeParse(form.get("email"));
    if (!parsed.success || parsed.data.endsWith("@guest.invalid"))
      return fail("Enter a valid email address.");
    if (!(await formVerified(form.get("challenge"), "guest")))
      return fail("Complete the security check.");
    const email = parsed.data,
      code = String(randomInt(10000000, 100000000)),
      challenge = randomUUID();
    const { data, error } = await guestDB().rpc("guest_access", {
      p_action: "request",
      p: { email, id: challenge, code: digest(challenge + ":" + code) },
    });
    if (error) return fail("Guest access is unavailable. Try again later.");
    if (!data)
      return fail(
        "Wait one minute between codes. You can request five per hour.",
      );
    const sent = await sendHtml({
      to: email,
      subject: "Your FutureFlip guest code",
      heading: "Verify your email",
      preview: "Your code expires in 10 minutes.",
      body:
        "Use this code to access your tickets and votes. It expires in 10 minutes.<br /><strong>" +
        code +
        "</strong><br />Do not share this code.",
    });
    if (!sent.id)
      return fail("Unable to email your code. Try again in a minute.");
    return fail("", challenge);
  } catch {
    return fail("Guest access is unavailable. Try again later.");
  }
}
export async function leave(form?: FormData) {
  const session = await sessionDigest();
  if (session)
    await guestDB().rpc("guest_access", { p_action: "logout", p: { session } });
  (await cookies()).delete(guestCookie);
  const change =
    form &&
    z
      .object({ event: z.string().regex(/^[a-z0-9-]{1,100}$/), tier: z.uuid() })
      .safeParse(Object.fromEntries(form));
  if (change?.success)
    redirect("/guest?event=" + change.data.event + "&tier=" + change.data.tier);
  redirect("/guest");
}
const order = z.object({
  quantity: z.coerce.number().int().min(1).max(20).default(1),
  event: z.uuid(),
  tier: z.uuid(),
  price: z.coerce.number().nonnegative(),
  holder: z
    .string()
    .trim()
    .min(1)
    .max(80)
    .regex(/^[^\p{Cc}]+$/u),
  method: z.enum(paymentMethods).optional(),
  reference: z.string().trim().min(4).max(90).optional(),
  demo: z.enum(["true", "false"]),
});
export async function book(_: string, form: FormData) {
  const token = await sessionDigest();
  if (!token || (await getClaims()))
    return "Your session changed. Refresh and continue as a guest.";
  const parsed = order.safeParse(Object.fromEntries(form));
  if (!parsed.success) return "Check your details and payment reference.";
  const t = parsed.data;
  if (
    (t.method === "Monime" || t.method === "Orange Web") &&
    t.demo === "false"
  ) {
    const url = await beginHosted(
      { token },
      {
        kind: "ticket",
        provider: t.method,
        target: t.event,
        tier: t.tier,
        price: t.price,
        holder: t.holder,
        quantity: t.quantity,
      },
    ).catch(() => null);
    if (!url)
      return "Unable to open checkout. Check your orders before retrying.";
    redirect(url);
  }
  if (
    t.demo === "false" &&
    t.price > 0 &&
    !(await manualTicketEnabled(t.event, t.method))
  )
    return "This payment method is unavailable. Refresh to check your options.";
  const { data, error } = await guestDB().rpc("guest_group_ticket", {
    p_quantity: t.quantity,
    token,
    p_event: t.event,
    p_tier: t.tier,
    p_holder: t.holder,
    p_price: t.price,
    p_demo: t.demo === "true",
    p_method: t.method ?? null,
    p_reference: t.reference ?? null,
  });
  if (error || !data)
    return error?.message === "sold_out"
      ? "Not enough tickets left. Refresh and choose a smaller group."
      : error?.message === "already_booked"
        ? "You already have this order. Refresh this page to view it."
        : error?.code === "23505"
          ? "This payment reference is already in use."
          : "Unable to book. Refresh to check availability, payment details and guest access.";
  revalidatePath("/console/events", "layout");
  const sent = await notifyGuest(t.demo === "true" ? "demo" : "ticket", data);
  redirect(
    "/guest?order=" + ticketReference(data) + (sent ? "" : "&mail=failed"),
  );
}
export async function guestVote(input: unknown) {
  const token = await sessionDigest();
  if (!token || (await getClaims()))
    return "Refresh to verify your guest session.";
  const parsed = ballotInput.safeParse(input);
  if (!parsed.success) return "Check your selection and payment details.";
  const { data, error } = await guestDB().rpc("guest_vote", {
    token,
    ...parsed.data,
  });
  if (error || !data)
    return error?.code === "P0001"
      ? error.message
      : "Unable to confirm. Refresh to check your vote.";
  const sent = await notifyGuest("vote", data);
  revalidatePath("/console/voting");
  revalidatePath("/guest");
  return sent ? "" : "Vote saved. Email failed. Check your vote below.";
}

export async function resendTicket(_: string, form: FormData) {
  const id = z.uuid().safeParse(form.get("id"));
  const guest = await guestHistory();
  if (!guest?.email || !id.success) return "Verify your email again.";
  const demo = guest.samples.some((t) => t.id === id.data);
  if (
    !demo &&
    !guest.tickets.some(
      (t) =>
        !t.voided &&
        t.id === id.data &&
        t.state === "issued" &&
        t.listed &&
        !t.cancelled,
    )
  )
    return "Ticket unavailable.";
  if (!rateLimit("guest-ticket:" + digest(guest.email), 3))
    return "Please wait ten minutes before requesting more emails.";
  return (await notifyGuest(demo ? "demo" : "ticket", id.data))
    ? "Check your inbox for the ticket link."
    : "Unable to send. You can still download your ticket here.";
}
