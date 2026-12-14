import { notFound, redirect } from "next/navigation";
import { DemoCheckout } from "@/app/dashboard/tickets/demo-checkout";
import { getClaims } from "@/lib/auth";
import { getEvent, scheduleTime } from "@/lib/events";
import { demoAvailable, tiers } from "@/lib/tickets";
import { createPublicClient } from "@/lib/console-supabase/server";
export const metadata = {
  title: "Demo ticket checkout",
  robots: { index: false, follow: false },
};
export default async function Checkout({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ tier?: string; demo?: string }>;
}) {
  const { slug } = await params;
  const query = await searchParams;
  const e = await getEvent(slug);
  if (!e?.ticket_demo) notFound();
  const tier = tiers(e.ticket_tiers).find((t) => t.id === query.tier);
  if (!tier) redirect("/events/" + e.slug + "#tickets");
  if (await getClaims())
    redirect("/dashboard/tickets?event=" + e.slug + "&tier=" + tier.id);
  const stock = await createPublicClient().rpc("ticket_availability", {
    p_event: e.id,
  });
  const available =
    !stock.error &&
    demoAvailable(
      e,
      tier,
      stock.data.find((r) => r.tier_id === tier.id)?.reserved ?? 0,
      scheduleTime(),
    );
  return (
    <section className="mx-auto max-w-xl px-4 py-10">
      <h1 className="mb-6 text-3xl font-semibold text-paper">
        Ticket checkout
      </h1>
      <div className="rounded-media bg-paper p-5 text-night wrap-anywhere sm:p-8">
        <DemoCheckout
          event={e}
          tier={tier}
          ready={query.demo === "ready"}
          reason={available ? null : "Booking unavailable"}
        />
      </div>
    </section>
  );
}
