import { StructuredData } from "@/components/public/structured-data";
import { company } from "@/lib/content";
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
  const url =
    article.canonical_url?.replace(
      /^https?:\/\/futureflipmultimedia\.com\//i,
      company.domain + "/",
    ) || "/news/" + article.slug;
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
  return (
    <>
      <StructuredData
        value={{
          "@type": "BreadcrumbList",
          itemListElement: [
            {
              "@type": "ListItem",
              position: 1,
              name: "Home",
              item: company.domain,
            },
            {
              "@type": "ListItem",
              position: 2,
              name: "News",
              item: company.domain + "/news",
            },
            { "@type": "ListItem", position: 3, name: article.title },
          ],
        }}
      />
      <StructuredData
        value={{
          "@type": "NewsArticle",
          headline: article.title,
          description: article.excerpt,
          datePublished: article.published_at,
          dateModified: article.updated_at,
          image: new URL(newsCard(article).cover.src, company.domain).href,
          author: article.author_name
            ? { "@type": "Person", name: article.author_name }
            : { "@type": "Organization", name: company.name },
          publisher: {
            "@type": "Organization",
            name: company.name,
            url: company.domain,
          },
        }}
      />
      <ArticleView article={article} />
    </>
  );
}
