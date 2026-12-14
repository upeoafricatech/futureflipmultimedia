"use server";
import { randomUUID } from "node:crypto";
import { redirect } from "next/navigation";
import { z } from "zod";
import { getClaims } from "@/lib/auth";
import { getEvent } from "@/lib/events";
import { demoAvailable, paymentMethods, tiers } from "@/lib/tickets";
import { createPublicClient } from "@/lib/console-supabase/server";
import { storeDemo } from "@/lib/demo-ticket";

const details = z.object({
  event: z.uuid(),
  slug: z
    .string()
    .max(100)
    .regex(/^[a-z0-9-]+$/),
  tier: z.uuid(),
  price: z.coerce.number().nonnegative(),
  holder: z
    .string()
    .trim()
    .min(1)
    .max(80)
    .regex(/^[^\p{Cc}]+$/u),
  role: z.enum(["member", "guest"]),
  email: z.email().max(254).optional(),
  method: z.enum(paymentMethods).optional(),
});

export async function simulateTicket(_: string, form: FormData) {
  const input = details.safeParse(Object.fromEntries(form));
  if (!input.success) return "Check your name, email and ticket details.";
  const t = input.data;
  const member = await getClaims();
  if (t.role === "member" ? !member?.email : member || !t.email)
    return "Your sign-in status changed. Reload the page before continuing.";
  const e = await getEvent(t.slug);
  const tier = tiers(e?.ticket_tiers).find((v) => v.id === t.tier);
  const unavailable =
    "This ticket has changed or is no longer available. Choose a ticket again.";
  if (!e?.ticket_demo || e.id !== t.event || !tier || tier.price !== t.price)
    return unavailable;
  if (tier.price > 0 && (!t.method || !e.ticket_methods.includes(t.method)))
    return "Choose an available payment method.";
  const stock = await createPublicClient().rpc("ticket_availability", {
    p_event: e.id,
  });
  if (
    stock.error ||
    !demoAvailable(
      e,
      tier,
      stock.data.find((r) => r.tier_id === tier.id)?.reserved ?? 0,
      Date.now(),
    )
  )
    return unavailable;
  // No payment credentials, provider calls, admission records or outgoing email.
  try {
    await storeDemo({
      id: randomUUID(),
      owner: member?.sub ?? "guest",
      holder: t.holder,
      slug: e.slug,
      event: e.id,
      tier: tier.id,
      category: tier.name,
      title: e.title,
      price: tier.price,
      issued: new Date().toISOString(),
    });
  } catch {
    return "Unable to prepare your demo ticket. Please try again.";
  }
  redirect(
    (member
      ? "/dashboard/tickets?event=" + e.slug + "&"
      : "/events/" + e.slug + "/checkout?") +
      "tier=" +
      tier.id +
      "&demo=ready",
  );
}
