import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, ChevronRight } from "lucide-react";
import { ArticleShare } from "@/components/public/news/article-share";
import {
  NewsStoryCard,
  newsTopicColor,
} from "@/components/public/news/story-card";
import { newsReadingTime, newsStories, newsStory } from "@/content/news";
import {
  bodyLeadClass,
  sectionTitleClass,
} from "@/lib/typography";
import { cn } from "@/lib/utils";

type NewsStoryPageProps = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return newsStories.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({
  params,
}: NewsStoryPageProps): Promise<Metadata> {
  const story = newsStory((await params).slug);
  if (!story) notFound();
  const pathname = `/news/${story.slug}`;

  return {
    title: story.title,
    description: story.summary,
    alternates: { canonical: pathname },
    openGraph: {
      title: story.title,
      description: story.summary,
      type: "article",
      url: pathname,
      images: [{ url: story.cover.src, alt: story.cover.alt }],
    },
  };
}

export default async function NewsStoryPage({ params }: NewsStoryPageProps) {
  const story = newsStory((await params).slug);
  if (!story) notFound();
  const shareUrl = new URL(
    `/news/${story.slug}`,
    process.env.NEXT_PUBLIC_SITE_URL ?? "https://futureflipmultimedia.com",
  ).href;
  const related = newsStories
    .filter(({ slug }) => slug !== story.slug)
    .slice(0, 2);

  return (
    <>
      <article>
        <header className="bg-linear-to-b from-studio/70 to-night">
          <div className="mx-auto max-w-5xl px-4 pt-6 sm:px-6 md:pt-10">
            <nav aria-label="Breadcrumb" className="text-sm text-muted">
              <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <li>
                  <Link
                    href="/"
                    className="inline-flex min-h-11 items-center hover:text-paper"
                  >
                    Home
                  </Link>
                </li>
                <li className="flex items-center gap-2">
                  <ChevronRight className="size-3" aria-hidden />
                  <Link
                    href="/news"
                    className="inline-flex min-h-11 items-center hover:text-paper"
                  >
                    News
                  </Link>
                </li>
                <li
                  className={cn(
                    "flex items-center gap-2 font-medium",
                    newsTopicColor[story.topic],
                  )}
                >
                  <ChevronRight className="size-3 text-muted" aria-hidden />
                  {story.topic}
                </li>
              </ol>
            </nav>
            <div className="py-5 md:pt-7 md:pb-8">
              <h1
                className={cn(
                  sectionTitleClass,
                  "max-w-4xl text-left text-balance lg:text-5xl lg:leading-[1.1]",
                )}
              >
                {story.title}
              </h1>
              <div className="mt-5 flex flex-col gap-3 lg:mt-7 lg:flex-row lg:items-start lg:justify-between lg:gap-6">
                <div className="flex items-center gap-3">
                  <Image
                    src="/icons/futureflip-192.png"
                    alt=""
                    width={44}
                    height={44}
                    className="hidden shrink-0 rounded-pill ring-1 ring-paper/15 lg:block"
                  />
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted lg:flex-col lg:items-start lg:gap-y-0.5">
                    <span className="font-medium text-paper lg:text-base">
                      FutureFlip Multimedia
                    </span>
                    <span aria-hidden className="lg:hidden">
                      ·
                    </span>
                    <span>{newsReadingTime(story)} min read</span>
                  </div>
                </div>
                <ArticleShare title={story.title} url={shareUrl} />
              </div>
            </div>
            <figure>
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-media bg-stage sm:aspect-video">
                <Image
                  src={story.cover.src}
                  alt={story.cover.alt}
                  fill
                  preload
                  sizes="(min-width: 1024px) 976px, 100vw"
                  className="object-cover"
                />
              </div>
              {story.cover.caption ? (
                <figcaption className="mt-2 text-sm text-muted">
                  {story.cover.caption}
                </figcaption>
              ) : null}
            </figure>
          </div>
        </header>

        <div className="mx-auto mt-8 grid max-w-5xl gap-8 px-4 sm:px-6 lg:mt-12 lg:grid-cols-[minmax(0,1fr)_15rem] lg:items-start lg:gap-12">
          <p className={cn("lg:col-start-1 lg:row-start-1", bodyLeadClass)}>
            {story.summary}
          </p>
          <aside className="lg:sticky lg:top-32 lg:col-start-2 lg:row-span-2 lg:row-start-1">
            <nav
              aria-label="On this page"
              className="rounded-media border border-paper/15 bg-studio/65 px-4 py-3"
            >
              <p className="text-base font-medium text-paper">On this page</p>
              <ul className="mt-2 divide-y divide-paper/10">
                {story.sections.map(({ id, title }) => (
                  <li key={id}>
                    <a
                      href={`#${id}`}
                      className="flex min-h-11 items-center justify-between gap-2 py-2 text-sm text-muted hover:text-paper"
                    >
                      {title}
                      <ChevronRight aria-hidden className="size-3 shrink-0" />
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </aside>
          <div className="min-w-0 lg:col-start-1 lg:row-start-2">
            <div className="space-y-9 md:space-y-12">
              {story.sections.map(({ id, title, paragraphs }) => (
                <section key={id} aria-labelledby={id}>
                  <h2
                    id={id}
                    className="scroll-mt-24 text-2xl leading-tight text-paper md:text-3xl lg:scroll-mt-32"
                  >
                    {title}
                  </h2>
                  <div className="mt-3 space-y-4 text-base leading-relaxed text-muted md:text-lg">
                    {paragraphs.map((paragraph) => (
                      <p key={paragraph}>{paragraph}</p>
                    ))}
                  </div>
                </section>
              ))}
            </div>
            <Link
              href={story.link.href}
              className="mt-8 inline-flex min-h-11 items-center gap-2 rounded-control bg-mic-gold px-4 text-base font-medium text-night hover:bg-mic-gold/90"
            >
              {story.link.label}
              <ArrowRight aria-hidden className="size-4 shrink-0" />
            </Link>
          </div>
        </div>
      </article>

      <section
        aria-labelledby="related-stories"
        className="mx-auto mt-12 max-w-5xl px-4 pb-14 sm:px-6 md:mt-16 md:pb-20"
      >
        <div className="border-t border-paper/15 pt-8">
          <h2 id="related-stories" className={sectionTitleClass}>
            More stories
          </h2>
          <ul className="mt-5 grid gap-3 md:grid-cols-2">
            {related.map((item) => (
              <li key={item.slug} className="min-w-0">
                <NewsStoryCard story={item} />
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
