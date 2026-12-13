import { AdminPage } from "@/components/admin/ui";
import { createClient } from "@/lib/console-supabase/server";
import { schemas, slugSchema } from "@/lib/shows/schema";
import { ShowEditor } from "./show-editor";

export default async function ShowsPage() {
  const db = await createClient();
  const { data, error } = await db
    .from("show_pages")
    .select("slug,revision,draft,published,has_draft,published_at");
  const pages = slugSchema.options.flatMap((slug) => {
    const row = data?.find((item) => item.slug === slug);
    if (!row) return [];
    const result = schemas[slug].safeParse(row.draft ?? row.published);
    return result.success
      ? [
          {
            slug,
            revision: row.revision,
            content: result.data,
            hasDraft: row.has_draft,
            publishedAt: row.published_at,
          },
        ]
      : [];
  });
  return (
    <AdminPage
      title="Shows & seasons"
      hint="Manage public show pages, season lineups and highlights."
    >
      {pages.length !== 2 && (
        <p
          role="alert"
          className="mb-4 rounded-lg border border-line bg-white p-5"
        >
          {!error && data?.length === 0
            ? "Only editors and owners can manage show pages."
            : "Some show content could not be loaded. Reload before editing."}
        </p>
      )}
      {pages.length > 0 && <ShowEditor pages={pages} />}
    </AdminPage>
  );
}
