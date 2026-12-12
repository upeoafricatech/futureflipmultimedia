import type { Metadata } from "next";
import { DottedPageHero } from "@/components/public/dotted-page-hero";
import { NewsStoryCard } from "@/components/public/news/story-card";
import { newsStories } from "@/content/news";
import { sectionTitleClass } from "@/lib/typography";

const [featured, ...stories] = newsStories;

export const metadata: Metadata = {
  title: "News",
  description:
    "Stories from Rap Rampage, Dance Plus and The Skills Advantage Masterclass.",
  alternates: { canonical: "/news" },
  openGraph: {
    title: "FutureFlip News",
    images: [{ url: featured.cover.src, alt: featured.cover.alt }],
  },
};

export default function NewsPage() {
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
          <div className="mt-5 grid min-w-0 gap-4 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:gap-5">
            <NewsStoryCard story={featured} featured />
            <ul className="grid min-w-0 gap-3 lg:grid-rows-3">
              {stories.map((story) => (
                <li key={story.slug} className="min-w-0">
                  <NewsStoryCard story={story} />
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}
