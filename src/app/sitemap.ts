import type { MetadataRoute } from "next";
import { company } from "@/lib/content";
import { getSchedule } from "@/lib/events";
import { getSitemapArticles } from "@/lib/blog";
export const dynamic = "force-dynamic";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = company.domain;
  const pages = [
    "/",
    "/rap-rampage",
    "/dance-plus",
    "/masterclass",
    "/watch",
    "/watch/live",
    "/events",
    "/vote",
    "/vote/rules",
    "/news",
    "/partners",
    "/about-us",
    "/contact",
    "/cookies",
    "/terms",
    "/privacy",
    "/payment-terms",
  ];
  const [events, news] = await Promise.all([
    getSchedule(),
    getSitemapArticles(),
  ]);
  return [
    ...pages.map((path) => ({ url: base + path })),
    ...events
      .filter((e) => !e.ticket_demo && !e.cancelled)
      .map((e) => ({
        url: base + "/events/" + encodeURIComponent(e.slug),
        lastModified: e.updated_at,
      })),
    ...news.flatMap((a) => {
      const path = "/news/" + encodeURIComponent(a.slug);
      const canonical = a.canonical_url?.replace(
        /^https?:\/\/futureflipmultimedia\.com\//i,
        base + "/",
      );
      if (canonical && canonical !== path && canonical !== base + path)
        return [];
      return [
        {
          url: base + path,
          lastModified: a.updated_at ?? a.published_at ?? undefined,
        },
      ];
    }),
  ];
}
