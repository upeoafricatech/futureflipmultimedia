import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { type NewsStory } from "@/content/news";
import { cn } from "@/lib/utils";

export const newsTopicColor: Record<NewsStory["topic"], string> = {
  "Rap Rampage": "text-mic-gold",
  "Dance Plus": "text-dance-violet",
  Masterclass: "text-paper",
};

export function NewsStoryCard({
  story,
  featured = false,
}: {
  story: NewsStory;
  featured?: boolean;
}) {
  return (
    <article className="h-full min-w-0">
      <Link
        href={`/news/${story.slug}`}
        className={cn(
          "group grid h-full overflow-hidden rounded-media border border-paper/15 bg-studio transition-colors hover:border-paper/40 focus-visible:outline-offset-[-3px]",
          featured
            ? "grid-rows-[auto_1fr]"
            : "grid-cols-[minmax(0,0.34fr)_minmax(0,1fr)] items-stretch lg:grid-cols-[minmax(0,0.54fr)_minmax(0,1fr)]",
        )}
      >
        <div
          className={cn(
            "relative min-w-0 overflow-hidden bg-pl-purple",
            featured ? "aspect-[16/10]" : "min-h-28",
          )}
        >
          <Image
            src={story.cover.src}
            alt=""
            fill
            loading={featured ? "eager" : undefined}
            sizes={
              featured
                ? "(min-width: 1200px) 656px, (min-width: 1024px) 55vw, 100vw"
                : "(min-width: 1200px) 180px, (min-width: 1024px) 16vw, 30vw"
            }
            className="object-cover transition-transform duration-500 motion-safe:group-hover:scale-105"
          />
        </div>
        <div
          className={cn(
            "flex min-w-0 flex-col justify-center",
            featured
              ? "gap-3 px-5 py-5 sm:px-7 sm:py-6"
              : "gap-2 px-3 py-3 sm:px-4",
          )}
        >
          <p
            className={cn(
              "text-sm font-medium",
              newsTopicColor[story.topic] ?? "text-mic-gold",
            )}
          >
            {story.topic}
          </p>
          <h3
            className={cn(
              "leading-tight text-paper",
              featured ? "text-2xl md:text-3xl" : "text-lg sm:text-xl",
            )}
          >
            {story.title}
          </h3>
          <p
            className={cn(
              "text-muted",
              featured
                ? "max-w-lg text-base leading-relaxed"
                : "hidden text-sm leading-snug lg:line-clamp-2",
            )}
          >
            {story.summary}
          </p>
          <div className="flex items-center justify-between gap-2 text-sm text-muted">
            <span>{story.minutes} min read</span>
            <ArrowUpRight
              aria-hidden
              className={cn(
                "shrink-0 text-paper transition-colors group-hover:text-mic-gold",
                featured ? "size-6" : "size-4",
              )}
            />
          </div>
        </div>
      </Link>
    </article>
  );
}
