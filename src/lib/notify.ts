import { z } from "zod";
import type { EnquiryTopic } from "@/features/content/schema";
import { Resend } from "resend";
import { formatMoney } from "@/lib/constants";
import { company } from "@/lib/content";
import { brandedEmailHtml, RESEND_FROM } from "@/lib/email";
import { createClient, createServiceClient } from "@/lib/console-supabase/server";

export { verifyTurnstile } from "@/lib/turnstile";

const hits = new Map<string, number[]>();

export function rateLimit(key: string, max = 8, windowMs = 10 * 60 * 1000) {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  if (recent.length >= max) return false;
  recent.push(now);
  hits.set(key, recent);
  return true;
}

export function escapeHtml(s: string) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

async function deskDb() {
  return (await createServiceClient()) ?? (await createClient());
}

export async function pushDeskEvent(opts: { type: string; title: string; body?: string; href?: string }) {
  const db = await deskDb();
  await db.from("notifications").insert({
    type: opts.type,
    title: opts.title,
    body: opts.body ?? "",
    href: opts.href ?? null,
  });
}

export async function logOutboundEmail(opts: {
  to: string;
  template: string;
  subject: string;
  leadId?: string | null;
  orderId?: string | null;
  invoiceId?: string | null;
  resendId?: string | null;
}) {
  const db = await deskDb();
  await db.from("email_log").insert({
    to_email: opts.to,
    template: opts.template,
    subject: opts.subject,
    lead_id: opts.leadId ?? null,
    order_id: opts.orderId ?? null,
    invoice_id: opts.invoiceId ?? null,
    resend_id: opts.resendId ?? null,
  });
}

export async function sendHtml(opts: {
  idempotencyKey?: string;
  to: string;
  subject: string;
  preview: string;
  heading: string;
  body: string;
  replyTo?: string;
  buttonLabel?: string;
  buttonUrl?: string;
  replyNote?: string;
  receipt?: { filename: string; content: Buffer };
}): Promise<{ id: string | null; error: string | null }> {
  if (opts.to.toLowerCase().endsWith("@guest.invalid")) return { id: null, error: "Browser guest" };
  const key = process.env.RESEND_API_KEY;
  if (!key) return { id: null, error: "Email is not configured on this deployment." };
  try {
    const client = new Resend(key);
    const message = {
      from: RESEND_FROM,
      to: opts.to,
      replyTo: opts.replyTo,
      attachments: opts.receipt ? [opts.receipt] : undefined,
      subject: opts.subject,
      text: opts.body.replace(/<br\s*\/?>/gi, "\n").replace(/<[^>]+>/g, ""),
      html: brandedEmailHtml({
        preview: opts.preview,
        heading: opts.heading,
        body: opts.body,
        buttonLabel: opts.buttonLabel,
        buttonUrl: opts.buttonUrl,
        sentTo: opts.to,
        replyNote: opts.replyNote,
      }),
    };
    const result = opts.idempotencyKey
      ? await client.emails.send(message, { idempotencyKey: opts.idempotencyKey })
      : await client.emails.send(message);
    if (result.error) return { id: null, error: result.error.message };
    if (!result.data?.id) return { id: null, error: "The email service did not accept the message." };
    return { id: result.data.id, error: null };
  } catch (err) {
    return { id: null, error: err instanceof Error ? err.message : "Could not reach the email service." };
  }
}

export async function notifyLead(enquiry: {
  name: string;
  contact: string;
  topic: EnquiryTopic;
  detail?: string;
  message: string;
}) {
  const email = z.email().safeParse(enquiry.contact);
  const lines = [
    "Name: " + enquiry.name,
    (email.success ? "Email: " : "Phone: ") + enquiry.contact,
    ...(enquiry.detail ? ["Details: " + enquiry.detail] : []),
    "",
    enquiry.message,
  ];
  return sendHtml({
    to: company.email,
    replyTo: email.success ? email.data : undefined,
    subject: "New enquiry - " + enquiry.topic,
    preview: "New FutureFlip enquiry about " + enquiry.topic,
    heading: enquiry.topic + " enquiry",
    body: escapeHtml(lines.join("\n")).replace(/\r?\n/g, "<br />"),
    replyNote: email.success
      ? "Reply to this email to contact the sender."
      : "Use the phone number above to contact the sender.",
  });
}

export async function sendLeadReply(opts: {
  to: string;
  name: string;
  body: string;
  leadId: string;
}) {
  const first = opts.name.split(" ")[0] || opts.name;
  const subject = `FutureFlip Multimedia`;
  const sent = await sendHtml({
    to: opts.to,
    replyTo: company.email,
    subject,
    preview: opts.body.slice(0, 80),
    heading: `Hello, ${escapeHtml(first)}.`,
    body: escapeHtml(opts.body).replace(/\n/g, "<br />"),
    replyNote: "Reply to this email and it reaches the team.",
  });
  await logOutboundEmail({
    to: opts.to,
    template: "lead_reply",
    subject: sent.error ? `Not delivered: ${sent.error}` : subject,
    leadId: opts.leadId,
    resendId: sent.id,
  }).catch(() => {});
  return sent.error ? { ok: false as const, error: sent.error } : { ok: true as const };
}

export async function notifyBuyerReceipt(opts: {
  email: string;
  amount: number;
  title: string;
  orderId?: string;
  invoiceId?: string;
  downloadUrl?: string;
  kind?: string;
  currency?: string;
  name?: string;
}) {
  const complimentary = opts.kind === "product" && opts.amount <= 0;
  const money = formatMoney(opts.amount, opts.currency);
  const subject =
    opts.kind === "ticket"
      ? `Your ticket: ${opts.title}`
      : opts.kind === "invoice"
        ? `Receipt: ${opts.title}`
        : `Your download: ${opts.title}`;
  const extra = opts.downloadUrl
    ? complimentary
      ? " This link is only for this request, and it works for seven days."
      : " This link is only for this purchase, and it works for seven days."
    : opts.kind === "ticket"
      ? " Show this email at the door, or keep it on your phone."
      : "";
  const hello = opts.name ? `Hello ${escapeHtml(opts.name)}. ` : "";
  const sent = await sendHtml({
    to: opts.email,
    subject,
    preview: complimentary ? opts.title : `${money} · ${opts.title}`,
    heading: complimentary ? "Your download is ready." : "Payment received.",
    body: complimentary
      ? `${hello}The download for ${opts.title} is ready.${extra}`
      : `${hello}Thank you. We received ${money} for ${opts.title}.${extra}`,
    buttonLabel: opts.downloadUrl ? "Download file" : undefined,
    buttonUrl: opts.downloadUrl,
  });
  await logOutboundEmail({
    to: opts.email,
    template: "order_receipt",
    subject: sent.error ? `Not delivered: ${sent.error}` : subject,
    orderId: opts.orderId,
    invoiceId: opts.invoiceId,
    resendId: sent.id,
  }).catch(() => {});
  await pushDeskEvent({
    type: "order",
    title: complimentary ? `Download: ${opts.title}` : `Paid: ${opts.title}`,
    body: opts.email,
    href: opts.invoiceId ? `/console/invoices/${opts.invoiceId}` : "/console/events",
  }).catch(() => {});
}

export async function notifyDeskCopy(opts: { subject: string; heading: string; body: string; buttonLabel?: string; buttonUrl?: string }) {
  const db = await deskDb();
  const { data: settings } = await db.from("console_settings").select("public_email").eq("id", 1).maybeSingle();
  const inbox = settings?.public_email || company.email;
  return sendHtml({
    to: inbox,
    subject: opts.subject,
    preview: opts.heading,
    heading: opts.heading,
    body: opts.body,
    buttonLabel: opts.buttonLabel,
    buttonUrl: opts.buttonUrl,
  });
}

export async function sendInvoiceEmail(opts: {
  to: string;
  name: string;
  number: string;
  total: number;
  invoiceId: string;
  url: string;
  payLinks?: { label: string; url: string; color: string }[];
}) {
  const subject = `Invoice ${opts.number} from FutureFlip Multimedia`;
  const payButtons = (opts.payLinks ?? [])
    .map(
      (link) =>
        `<a href="${link.url}" style="display:inline-block;margin:0 8px 8px 0;padding:12px 16px;background:${link.color};color:#ffffff;font-family:Arial,Helvetica,sans-serif;font-size:14px;font-weight:700;text-decoration:none">${escapeHtml(link.label)}</a>`,
    )
    .join("");
  const sent = await sendHtml({
    to: opts.to,
    replyTo: company.email,
    subject,
    preview: `${opts.number} · SLE ${opts.total.toLocaleString("en-SL")}`,
    heading: `Invoice ${opts.number}`,
    body: `Hello, ${escapeHtml(opts.name.split(" ")[0] || opts.name)}. Please find invoice ${opts.number} for SLE ${opts.total.toLocaleString("en-SL")}. You can view or print it from the link below.${payButtons ? `<br /><br />Pay it now:<br /><br />${payButtons}` : ""}`,
    buttonLabel: "View invoice",
    buttonUrl: opts.url,
    replyNote: "Reply to this email and it reaches the team.",
  });
  await logOutboundEmail({
    to: opts.to,
    template: "invoice_send",
    subject: sent.error ? `Not delivered: ${sent.error}` : subject,
    invoiceId: opts.invoiceId,
    resendId: sent.id,
  }).catch(() => {});
  return sent.error ? { ok: false as const, error: sent.error } : { ok: true as const };
}

export async function firePublishWebhook(body: {
  type: "article" | "product" | "work" | "event";
  title: string;
  url: string;
  excerpt?: string;
}) {
  const hook =
    process.env.SOCIAL_PUBLISH_WEBHOOK_URL ||
    (await import("@/lib/cms").then((m) => m.getSettings().then((s) => s?.social_publish_webhook_url)));
  if (!hook) return;
  await fetch(hook, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  }).catch(() => {});
}
