import type { ArticleCard } from "@/lib/blog";
import { publicMediaUrl } from "@/lib/constants";

export function newsCard(article: ArticleCard) {
  return {
    slug: article.slug,
    topic: article.category || "News",
    title: article.title,
    summary: article.excerpt,
    minutes: article.reading_minutes || 1,
    cover: {
      src:
        publicMediaUrl(article.cover_path) ||
        "/images/rap-rampage/cypher-02.jpg",
      alt: article.cover_path
        ? article.cover_alt || article.title
        : "Rap Rampage cypher",
    },
  };
}

export type NewsStory = ReturnType<typeof newsCard>;
export function validNewsLink(path: string) {
  return /^\/(?![\/\\])[^\s\\]*$/.test(path);
}
