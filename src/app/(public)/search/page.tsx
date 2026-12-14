import { Search, ChevronRight } from "lucide-react";
import Link from "next/link";
import { getAllLiveArticleCards } from "@/lib/blog";
import { getSchedule } from "@/lib/events";
import { watchChannel } from "@/lib/youtube-server";
import { masterclassTopics } from "@/content/masterclass";
import { searchItems, type SearchItem } from "./search-items";

export const metadata = {
  title: "Search FutureFlip",
  robots: { index: false, follow: true },
};
const pages: SearchItem[] = [
  {
    title: "Rap Rampage",
    href: "/rap-rampage",
    type: "Show",
    keywords: "artists battles music",
  },
  {
    title: "Dance Plus",
    href: "/dance-plus",
    type: "Show",
    keywords: "dance awards",
  },
  {
    title: "The Skills Advantage Masterclass",
    href: "/masterclass",
    type: "Learn",
    keywords: "classes",
  },
  { title: "Events", href: "/events", type: "Schedule", keywords: "tickets" },
  {
    title: "Watch",
    href: "/watch",
    type: "Videos",
    keywords: "performances music",
  },
  { title: "Vote", href: "/vote", type: "Voting", keywords: "rounds results" },
  { title: "Watch live", href: "/watch/live", type: "Video" },
  { title: "News", href: "/news", type: "Stories" },
  { title: "Voting rules", href: "/vote/rules", type: "Voting" },
  { title: "About FutureFlip", href: "/about", type: "Company" },
  { title: "Partners", href: "/partners", type: "Company" },
  {
    title: "Contact",
    href: "/contact",
    type: "Company",
    keywords: "help support",
  },
  ...masterclassTopics.map((t) => ({
    title: t.title,
    keywords: t.learn,
    href: "/masterclass?topic=" + encodeURIComponent(t.slug) + "#classes",
    type: "Masterclass",
  })),
];

async function resultsFor(q: string) {
  if (!q) return { items: pages.slice(0, 6), partial: false };
  const [news, events, channel] = await Promise.all([
    getAllLiveArticleCards().catch(() => null),
    getSchedule().catch(() => null),
    watchChannel().catch(() => null),
  ]);
  const items = searchItems(
    [
      ...pages,
      ...(news ?? []).map((a) => ({
        type: "News",
        title: a.title,
        href: "/news/" + encodeURIComponent(a.slug),
        keywords: [
          a.excerpt,
          a.category,
          a.author_name,
          ...(a.tags ?? []),
        ].join(" "),
      })),
      ...(events ?? [])
        .filter((e) => !e.ticket_demo && !e.cancelled)
        .map((e) => ({
          type: "Event",
          title: e.title,
          href: "/events/" + encodeURIComponent(e.slug),
          keywords: [e.summary, e.venue, e.category].join(" "),
        })),
      ...(channel?.videos ?? []).map((v) => ({
        type: "Video",
        title: v.title,
        href: "/watch?video=" + encodeURIComponent(v.id),
      })),
    ],
    q,
  );
  return { items, partial: !news || !events || !channel || channel.error };
}

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string | string[] }>;
}) {
  const raw = (await searchParams).q;
  const q = typeof raw === "string" ? raw.trim().slice(0, 80) : "";
  const { items, partial } = await resultsFor(q);
  return (
    <section className="mx-auto min-h-[70dvh] w-full max-w-2xl px-5 py-9 text-paper">
      <h1 className="text-3xl font-semibold">Search FutureFlip</h1>
      <form
        key={q}
        role="search"
        action="/search"
        method="get"
        className="mt-6 flex items-center rounded-full border border-paper/30 bg-studio p-1.5 pl-5 focus-within:border-mic-gold"
      >
        <input
          type="search"
          defaultValue={q}
          name="q"
          maxLength={80}
          aria-label="Search FutureFlip"
          placeholder="Shows, videos, classes, news…"
          className="min-w-0 flex-1 bg-transparent outline-none placeholder:text-muted"
          enterKeyHint="search"
        />
        <button
          aria-label="Search"
          className="grid size-11 shrink-0 place-items-center rounded-full bg-mic-gold text-night"
        >
          <Search size={20} />
        </button>
      </form>
      <div className="mt-8 flex items-center justify-between gap-4">
        <h2 className="text-lg font-semibold" role="status">
          {q
            ? items.length + " result" + (items.length === 1 ? "" : "s")
            : "Explore FutureFlip"}
        </h2>
        {q && (
          <Link href="/search" className="py-3 text-sm text-mic-gold">
            Clear search
          </Link>
        )}
      </div>
      {partial && (
        <p className="my-3 text-sm text-muted">
          Some results are unavailable. Try again shortly.
        </p>
      )}
      {!items.length && (
        <p className="mt-3 wrap-anywhere text-muted">
          No matches for “{q}”. Try a show name, artist or topic.
        </p>
      )}
      <ul className="mt-3 divide-y divide-paper/10">
        {items.map((item) => (
          <li key={item.href}>
            <Link
              prefetch={false}
              href={item.href}
              className="group flex items-center justify-between gap-3 py-4 hover:text-mic-gold"
            >
              <span className="min-w-0 wrap-anywhere font-medium">
                <span className="mb-1 block text-xs font-semibold tracking-wider text-muted uppercase">
                  {item.type}
                </span>
                {item.title}
              </span>
              <ChevronRight
                aria-hidden
                className="size-5 shrink-0 text-mic-gold"
              />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
