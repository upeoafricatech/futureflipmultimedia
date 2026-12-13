import { notFound } from "next/navigation";
import { getPreviewArticleBySlug } from "@/lib/blog";
import { ArticleView } from "@/components/public/news/article-view";

export const metadata = {
  title: "News preview",
  robots: { index: false, follow: false },
};
export default async function Preview({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const article = await getPreviewArticleBySlug((await params).slug);
  if (!article) notFound();
  return (
    <main className="min-h-screen bg-night text-paper">
      <p className="bg-mic-gold p-2 text-center text-sm text-night">
        Staff preview of saved changes
      </p>
      <ArticleView article={article} preview />
    </main>
  );
}
