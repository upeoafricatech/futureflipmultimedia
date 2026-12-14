import { notFound, redirect } from "next/navigation";
import { getClaims } from "@/lib/auth";
import { getEvent } from "@/lib/events";
import { tiers } from "@/lib/tickets";
export const metadata = {
  title: "Ticket checkout",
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
  if (!e) notFound();
  const tier = tiers(e.ticket_tiers).find((t) => t.id === query.tier);
  if (!tier) redirect("/events/" + e.slug + "#tickets");
  if (await getClaims())
    redirect("/dashboard/tickets?event=" + e.slug + "&tier=" + tier.id);
  redirect("/guest?event=" + e.slug + "&tier=" + tier.id);
}
