import type { Metadata } from "next";
import { DottedPageHero } from "@/components/public/dotted-page-hero";
import { NewsStoryCard } from "@/components/public/news/story-card";
import Link from "next/link";
import { cache } from "react";
import { getLiveArticles } from "@/lib/blog";
import { newsCard } from "@/content/news";
import { sectionTitleClass } from "@/lib/typography";

const pageData = cache((page: number) => getLiveArticles({ page }));
type Props = { searchParams: Promise<{ page?: string }> };
async function readPage({ searchParams }: Props) {
  const raw = Number((await searchParams).page);
  const page = Number.isInteger(raw) && raw > 0 && raw < 100000 ? raw : 1;
  const { posts, pages } = await pageData(page);
  const [featured, ...stories] = posts.map(newsCard);
  return { featured, stories, page, pages };
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { featured, page } = await readPage(props);
  return {
    title: "News",
    description:
      "Stories from Rap Rampage, Dance Plus and The Skills Advantage Masterclass.",
    alternates: { canonical: page === 1 ? "/news" : "/news?page=" + page },
    openGraph: {
      title: "FutureFlip News",
      images: featured
        ? [{ url: featured.cover.src, alt: featured.cover.alt }]
        : ["/images/rap-rampage/cypher-06.jpg"],
    },
  };
}
export default async function NewsPage(props: Props) {
  const { featured, stories, page, pages } = await readPage(props);
  return (
    <div className="relative isolate overflow-x-clip">
      <DottedPageHero
        title="News"
        description="Stories from the stage, the studio and the people behind Rap Rampage, Dance Plus and The Skills Advantage Masterclass."
      />
      <section
        aria-labelledby="news-stories"
        className="relative border-t border-paper/10"
      >
        <div className="mx-auto max-w-[var(--content-max)] px-4 py-10 md:px-6 md:py-14">
          <h2 id="news-stories" className={sectionTitleClass}>
            Stories
          </h2>
          {featured ? (
            <div
              className={
                stories.length
                  ? "mt-5 grid min-w-0 gap-4 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:gap-5"
                  : "mt-5 max-w-3xl"
              }
            >
              <NewsStoryCard story={featured} featured />
              <ul className="grid min-w-0 gap-3 lg:auto-rows-fr">
                {stories.slice(0, 3).map((story) => (
                  <li key={story.slug} className="min-w-0">
                    <NewsStoryCard story={story} />
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <p className="mt-5 text-muted">No stories here yet.</p>
          )}
          {stories.length > 3 && (
            <ul className="mt-5 grid gap-4 md:grid-cols-2">
              {stories.slice(3).map((story) => (
                <li key={story.slug} className="min-w-0">
                  <NewsStoryCard story={story} />
                </li>
              ))}
            </ul>
          )}
          {pages > 1 || page > 1 ? (
            <nav
              aria-label="News pages"
              className="mt-8 flex gap-6 text-mic-gold"
            >
              {page > 1 && (
                <Link href={"/news?page=" + (page - 1)}>Newer stories</Link>
              )}
              {page < pages && (
                <Link href={"/news?page=" + (page + 1)}>Older stories</Link>
              )}
            </nav>
          ) : null}
        </div>
      </section>
    </div>
  );
}
