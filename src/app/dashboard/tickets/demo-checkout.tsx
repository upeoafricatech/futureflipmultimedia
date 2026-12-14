import { formatEventWhen } from "@/components/events/utils";
import { getClaims, getOwnProfile } from "@/lib/auth";
import { latestDemo } from "@/lib/demo-ticket";
import type { getEvent } from "@/lib/events";
import { ticketVenue, ticketPrice, type Tier } from "@/lib/tickets";
import { memberName } from "../member-name";
import { Receipt } from "./receipt";
import { DemoForm } from "./demo-form";

export async function DemoCheckout({
  event: e,
  tier,
  ready,
  reason,
}: {
  event: NonNullable<Awaited<ReturnType<typeof getEvent>>>;
  tier: Tier;
  ready: boolean;
  reason: string | null;
}) {
  if (!e.ticket_demo) return null;
  const member = await getClaims();
  const sample = ready ? await latestDemo(member?.sub ?? "guest") : null;
  const when = formatEventWhen(e.starts_at, e.ends_at);
  const account = "/dashboard/tickets?event=" + e.slug + "&tier=" + tier.id;
  const change = (
    <a
      className="inline-flex min-h-11 items-center text-sm font-semibold text-brand-700 underline"
      href={
        member ? "/dashboard/tickets#events" : "/events/" + e.slug + "#tickets"
      }
    >
      Change ticket
    </a>
  );
  if (ready) {
    if (
      !sample ||
      sample.event !== e.id ||
      sample.tier !== tier.id ||
      e.cancelled
    )
      return (
        <div>
          <p>This sample is unavailable or has expired.</p>
          {change}
        </div>
      );
    return (
      <div className="space-y-4">
        <h2 className="text-xl font-semibold">Your demo ticket is ready</h2>
        <p className="text-sm text-body">
          No charge or admission. Download your copy now. Only your latest demo
          is kept in this browser for 24 hours.
        </p>
        <Receipt
          ticket={{
            id: sample.id,
            title: sample.title,
            holder: sample.holder,
            tier: sample.category,
            issued: formatEventWhen(sample.issued),
            when,
            venue: ticketVenue(e),
            total: ticketPrice(sample.price),
            demo: true,
            used: false,
          }}
        />
        <p className="text-sm text-body">
          Scanning this QR shows a demo reference and “No admission”.
        </p>
        {change}
      </div>
    );
  }
  if (reason)
    return (
      <div>
        <p>{reason}</p>
        {change}
      </div>
    );
  const profile = member ? await getOwnProfile() : null;
  return (
    <div className="space-y-4">
      <h2 className="text-xl font-semibold">{e.title}</h2>
      <p className="text-sm text-body">
        {when} · {ticketVenue(e)}
      </p>
      <div className="flex flex-wrap justify-between gap-3 border-y border-line py-4 text-lg font-semibold">
        <span>1 × {tier.name}</span>
        <span>{ticketPrice(tier.price)}</span>
      </div>
      <p className="rounded-control bg-surface-2 p-3 text-sm">
        Demo only. No charge, email or admission.
      </p>
      {!member && (
        <p className="text-sm">
          No account needed. Already a member?{" "}
          <a
            className="font-semibold text-brand-700 underline"
            href={"/login?next=" + encodeURIComponent(account)}
          >
            Sign in
          </a>
        </p>
      )}
      <DemoForm
        key={tier.id}
        event={e.id}
        slug={e.slug}
        tier={tier.id}
        methods={e.ticket_methods}
        price={tier.price}
        member={
          member
            ? {
                name: memberName(profile?.fullName, member.user_metadata) ?? "",
                email: member.email ?? "",
              }
            : undefined
        }
      />
      {change}
    </div>
  );
}
