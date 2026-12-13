import { ArrowRight } from "lucide-react";
import { getLiveArticles } from "@/lib/blog";
import { newsCard } from "@/content/news";
import { Reveal } from "@/components/motion/reveal";
import { NewsStoryCard } from "./news/story-card";
import { ActionLink } from "./rap-rampage/action-link";
import { Section } from "./rap-rampage/section";
import { SectionHeading } from "./rap-rampage/section-heading";

export async function HomeAboutTeaser() {
  const { posts } = await getLiveArticles();
  return (
    <Section labelledBy="home-about-heading">
      <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
        <Reveal>
          <SectionHeading id="home-about-heading" title="Made in Freetown" />
          <p className="mt-5 max-w-lg text-lg leading-relaxed text-muted">
            In 2022, Rap Rampage gave young rappers a microphone to speak about
            drug abuse in their communities. Today, FutureFlip Multimedia also
            brings dancers to television and trains the people behind the
            cameras.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2">
            <ActionLink variant="secondary" href="/about">
              Our story <ArrowRight aria-hidden className="size-4" />
            </ActionLink>
            <ActionLink variant="inline" href="/about#mamud">
              Meet Mamud Jalloh
            </ActionLink>
          </div>
        </Reveal>
        <div>
          <div className="mb-5 flex flex-wrap items-center justify-between gap-x-4">
            <SectionHeading id="home-news-heading" title="News" />
            <ActionLink href="/news" variant="inline">
              All stories <ArrowRight aria-hidden className="size-4" />
            </ActionLink>
          </div>
          {!posts.length && (
            <p className="text-muted">No stories published yet.</p>
          )}
          <ul className="grid gap-4">
            {posts
              .slice(0, 2)
              .map(newsCard)
              .map((story) => (
                <li key={story.slug}>
                  <NewsStoryCard story={story} />
                </li>
              ))}
          </ul>
        </div>
      </div>
    </Section>
  );
}
