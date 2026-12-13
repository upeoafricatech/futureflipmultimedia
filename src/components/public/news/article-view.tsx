import Image from "next/image";
import Link from "next/link";

import { ArrowRight, ChevronRight } from "lucide-react";
import { ArticleShare } from "@/components/public/news/article-share";
import {
  NewsStoryCard,
  newsTopicColor,
} from "@/components/public/news/story-card";
import { newsCard, validNewsLink } from "@/content/news";
import { bodyLeadClass, sectionTitleClass } from "@/lib/typography";
import { cn } from "@/lib/utils";

import type { getLiveArticleBySlug } from "@/lib/blog";
import type { Article as StoredArticle } from "@/lib/cms";

// Draft previews have no publication date yet.
type Article = Pick<
  StoredArticle,
  keyof NonNullable<Awaited<ReturnType<typeof getLiveArticleBySlug>>>
>;
import { getRelatedArticles, renderArticleBody } from "@/lib/blog";
import { publicMediaUrl } from "@/lib/constants";

export async function ArticleView({
  article,
  preview = false,
}: {
  article: Article;
  preview?: boolean;
}) {
  const story = newsCard(article);
  const { html, toc } = renderArticleBody(article.body);
  const related = (await getRelatedArticles(article, 2)).map(newsCard);
  const authorPhoto = publicMediaUrl(article.author_photo_path);
  const shareUrl = new URL(
    `/news/${story.slug}`,
    process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.futureflipmultimedia.com",
  ).href;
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
                    newsTopicColor[story.topic] ?? "text-mic-gold",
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
                    src={authorPhoto || "/icons/futureflip-192.png"}
                    alt=""
                    width={44}
                    height={44}
                    className="hidden shrink-0 rounded-pill ring-1 ring-paper/15 lg:block"
                  />
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted lg:flex-col lg:items-start lg:gap-y-0.5">
                    <span className="font-medium text-paper lg:text-base">
                      {article.author_name || "FutureFlip Multimedia"}
                    </span>
                    <span aria-hidden className="lg:hidden">
                      ·
                    </span>
                    <span>{story.minutes} min read</span>
                  </div>
                </div>
                {!preview && (
                  <ArticleShare title={story.title} url={shareUrl} />
                )}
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
              {article.cover_caption ? (
                <figcaption className="mt-2 text-sm text-muted">
                  {article.cover_caption}
                </figcaption>
              ) : null}
            </figure>
          </div>
        </header>

        <div className="mx-auto mt-8 grid max-w-5xl gap-8 px-4 sm:px-6 lg:mt-12 lg:grid-cols-[minmax(0,1fr)_15rem] lg:items-start lg:gap-12">
          <p className={cn("lg:col-start-1 lg:row-start-1", bodyLeadClass)}>
            {story.summary}
          </p>
          {toc.length > 0 && (
            <aside className="lg:sticky lg:top-32 lg:col-start-2 lg:row-span-2 lg:row-start-1">
              <nav
                aria-label="On this page"
                className="rounded-media border border-paper/15 bg-studio/65 px-4 py-3"
              >
                <p className="text-base font-medium text-paper">On this page</p>
                <ul className="mt-2 divide-y divide-paper/10">
                  {toc.map(({ id, text: title }) => (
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
          )}
          <div className="min-w-0 lg:col-start-1 lg:row-start-2">
            <div
              className="space-y-4 text-base leading-relaxed text-muted wrap-anywhere md:text-lg [&_h2]:mt-9 md:[&_h2]:mt-12 [&_h2:first-child]:mt-0 [&_h2]:text-2xl md:[&_h2]:text-3xl [&_h3]:text-xl [&_h4]:text-lg [&_:is(h2,h3,h4)]:scroll-mt-32 [&_:is(h2,h3,h4)]:leading-tight [&_:is(h2,h3,h4)]:text-paper [&_a]:text-mic-gold [&_a]:underline [&_ul]:list-disc [&_ol]:list-decimal [&_:is(ul,ol)]:pl-6 [&_blockquote]:border-l-2 [&_blockquote]:border-mic-gold [&_blockquote]:pl-4 [&_iframe]:aspect-video [&_iframe]:h-auto [&_iframe]:w-full [&_img]:h-auto [&_img]:max-w-full [&_figcaption]:text-sm [&_table]:block [&_table]:overflow-x-auto [&_:is(td,th)]:border [&_:is(td,th)]:p-2 [&_pre]:overflow-x-auto"
              dangerouslySetInnerHTML={{ __html: html }}
            />
            {article.gallery.length > 0 && (
              <div className="mt-8 grid grid-cols-2 gap-3">
                {article.gallery.map((path, i) => (
                  <Image
                    key={i}
                    src={publicMediaUrl(path)!}
                    alt=""
                    width={640}
                    height={480}
                    className="aspect-[4/3] w-full rounded-media object-cover"
                  />
                ))}
              </div>
            )}
            {article.cta_label &&
              article.cta_href &&
              validNewsLink(article.cta_href) && (
                <Link
                  href={article.cta_href}
                  className="mt-8 inline-flex min-h-11 items-center gap-2 rounded-control bg-mic-gold px-4 text-base font-medium text-night hover:bg-mic-gold/90"
                >
                  {article.cta_label}
                  <ArrowRight aria-hidden className="size-4 shrink-0" />
                </Link>
              )}
          </div>
        </div>
      </article>

      {related.length > 0 && (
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
      )}
    </>
  );
}
