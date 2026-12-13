import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getLiveArticleBySlug } from "@/lib/blog";
import { publicMediaUrl } from "@/lib/constants";
import { newsCard } from "@/content/news";
import { ArticleView } from "@/components/public/news/article-view";

type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const article = await getLiveArticleBySlug((await params).slug);
  if (!article) notFound();
  const { cover } = newsCard(article);
  const title = article.meta_title || article.title;
  const description = article.meta_description || article.excerpt;
  const url = article.canonical_url || "/news/" + article.slug;
  return {
    title,
    description,
    keywords: article.keywords,
    alternates: { canonical: url },
    robots: article.noindex ? { index: false } : undefined,
    openGraph: {
      title,
      description,
      type: "article",
      url,
      publishedTime: article.published_at ?? undefined,
      modifiedTime: article.updated_at,
      images: [
        {
          url: publicMediaUrl(article.og_image_path) || cover.src,
          alt: cover.alt,
        },
      ],
    },
  };
}

export default async function NewsStoryPage({ params }: Props) {
  const article = await getLiveArticleBySlug((await params).slug);
  if (!article) notFound();
  return <ArticleView article={article} />;
}
