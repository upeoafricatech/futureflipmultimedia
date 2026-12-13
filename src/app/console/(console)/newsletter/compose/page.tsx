import { formatEventWhen } from "@/components/events/utils";
import Link from "next/link";
import { createClient } from "@/lib/console-supabase/server";
import { getStaff } from "@/lib/cms";
import { AdminPage, Panel } from "@/components/admin/ui";
import { ComposeForm } from "@/components/admin/newsletter/ComposeForm";

export default async function ComposePage({
  searchParams,
}: {
  searchParams: Promise<{ article?: string; event?: string }>;
}) {
  const { article, event } = await searchParams;
  const supabase = await createClient();
  const staff = await getStaff();
  const canSend = staff?.role === "owner" || staff?.role === "editor";

  const [
    { data: articles, error: articlesError },
    { data: events, error: eventsError },
    { count },
    { data: campaigns },
  ] = await Promise.all([
    supabase
      .from("articles")
      .select("id, title, excerpt")
      .is("deleted_at", null)
      .lte("published_at", new Date().toISOString())
      .order("published_at", { ascending: false }),
    supabase
      .from("events")
      .select("id, title, summary, starts_at, ends_at,cancelled,venue")
      .is("deleted_at", null)
      .lte("published_at", new Date().toISOString())
      .order("starts_at"),
    supabase
      .from("newsletter_subscribers")
      .select("id", { count: "exact", head: true })
      .eq("status", "subscribed"),
    supabase
      .from("newsletter_campaigns")
      .select("id, kind, subject, sent_count, failed_count, created_at")
      .order("created_at", { ascending: false })
      .limit(12),
  ]);

  if (eventsError) throw new Error("Unable to load newsletter events");
  if (articlesError) throw new Error("Unable to load newsletter stories");
  return (
    <AdminPage
      title="Send to the list"
      hint="Only subscribed addresses receive campaigns."
      action={
        <Link
          href="/console/newsletter"
          className="text-sm font-medium text-brand-600 hover:text-brand-700"
        >
          Back to the list
        </Link>
      }
    >
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <Panel title="This send">
          {!process.env.RESEND_API_KEY && (
            <p className="mb-4 text-sm text-body">
              Email delivery needs a Resend API key and verified sender.
            </p>
          )}
          {(count ?? 0) > 500 && (
            <p role="alert">Campaigns are limited to 500 addresses per send.</p>
          )}
          {event && !events?.some((e) => e.id === event) ? (
            <p role="alert">
              This event is unavailable. Choose a published event.
            </p>
          ) : article && !articles?.some((a) => a.id === article) ? (
            <p role="alert">
              This article is unavailable. Choose a live story from News.
            </p>
          ) : (
            <ComposeForm
              key={event || article}
              eventId={event}
              articleId={article}
              configured={!!process.env.RESEND_API_KEY}
              canSend={canSend}
              subscribers={count ?? 0}
              articles={(articles ?? []).map((row) => ({
                id: row.id,
                title: row.title,
                detail: row.excerpt,
              }))}
              events={(events ?? []).map((row) => ({
                id: row.id,
                title: (row.cancelled ? "Cancelled · " : "") + row.title,
                detail: [
                  row.cancelled
                    ? "This event has been cancelled."
                    : row.summary,
                  formatEventWhen(row.starts_at, row.ends_at),
                  row.venue,
                ]
                  .filter(Boolean)
                  .join("\n"),
              }))}
            />
          )}
        </Panel>
        <Panel title="Earlier sends">
          {(campaigns ?? []).length ? (
            <ul className="space-y-3">
              {(campaigns ?? []).map((row) => (
                <li
                  key={row.id}
                  className="border-b border-line pb-3 last:border-0 last:pb-0"
                >
                  <p className="text-sm font-medium text-ink-900">
                    {row.subject}
                  </p>
                  <p className="mt-1 text-xs text-muted">
                    {row.kind} · {row.sent_count} sent
                    {row.failed_count
                      ? ` · ${row.failed_count} failed`
                      : ""} ·{" "}
                    {new Date(row.created_at).toLocaleString("en-SL", {
                      dateStyle: "medium",
                      timeStyle: "short",
                    })}
                  </p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-body">
              Nothing has been sent from here yet.
            </p>
          )}
        </Panel>
      </div>
    </AdminPage>
  );
}
