import "server-only";
import { notifyGuest } from "./guest";
import { escapeHtml, rateLimit, sendHtml } from "./notify";
import { ticketReference } from "./tickets";
import { ticketStatus } from "./ticket-status";
import type { Database } from "./database.types";
export async function sendTicketLink(
  p: Database["public"]["Tables"]["event_passes"]["Row"],
  e: {
    starts_at: string | null;
    ends_at: string | null;
    cancelled: boolean;
    published_at: string | null;
    deleted_at: string | null;
    ticket_demo: boolean;
    title: string;
  },
) {
  if (
    p.demo ||
    p.voided_at ||
    e.ticket_demo ||
    !e.starts_at ||
    !ticketStatus(
      p.state,
      { ...e, starts_at: e.starts_at },
      !!e.published_at &&
        !e.deleted_at &&
        Date.parse(e.published_at) <= Date.now(),
      Date.now(),
    ).active
  )
    return "Ticket unavailable.";
  if (p.guest_id && p.email.endsWith("@guest.invalid"))
    return "This browser guest has no email address.";
  if (!rateLimit("ticket-link:" + p.id, 3))
    return "Please wait ten minutes before requesting another link.";
  const heading = "Your ticket for " + e.title;
  const ok = p.guest_id
    ? await notifyGuest("ticket", p.id)
    : !!(
        await sendHtml({
          to: p.email,
          subject: heading,
          preview: heading,
          heading,
          body:
            escapeHtml(p.tier_name + " · " + ticketReference(p.id)) +
            "<br />Sign in to open your ticket.",
          buttonLabel: "Open ticket",
          buttonUrl: new URL(
            "/dashboard/tickets?ticket=" + p.id,
            process.env.NEXT_PUBLIC_SITE_URL ||
              "https://www.futureflipmultimedia.com",
          ).href,
        })
      ).id;
  return ok ? "Ticket link sent." : "Email unavailable. Try again later.";
}
