import { formVerified } from "@/lib/turnstile";
import { memberForm } from "@/lib/verified-forms";
import { FormChallenge } from "@/components/security/TurnstileField";
import Link from "next/link";
import { eventInbox } from "@/lib/events";
import { formatEventWhen } from "@/components/events/utils";
import { AdminPage } from "@/components/admin/ui";
import { createClient } from "@/lib/console-supabase/server";
import { requireUser } from "@/lib/auth";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

const path = "/dashboard/notifications";
async function save(form: FormData) {
  "use server";
  const member = await requireUser(path);
  if (!(await formVerified(form.get("challenge"), "preferences")))
    redirect(path + "?error=1");
  const value = z.enum(["on", "off"]).safeParse(form.get("updates"));
  if (!value.success) redirect(path + "?error=1");
  const { error } = await memberForm(member.sub, "my_email_updates", {
    p_enabled: value.data === "on",
  });
  if (error) redirect(path + "?error=1");
  revalidatePath(path);
  revalidatePath("/console/newsletter");
  revalidatePath("/console");
  redirect(path + "?saved=1");
}
async function markRead(form: FormData) {
  "use server";
  const user = await requireUser(path);
  const id = z.uuid().safeParse(form.get("id"));
  const version = z.iso
    .datetime({ offset: true })
    .safeParse(form.get("version"));
  if (!id.success || !version.success) redirect(path + "?readError=1");
  const db = await createClient();
  const { error } = await db
    .from("event_reads")
    .upsert({ member_id: user.sub, event_id: id.data, version: version.data });
  if (error) redirect(path + "?readError=1");
  revalidatePath("/dashboard", "layout");
}
export default async function Notifications({
  searchParams,
}: {
  searchParams: Promise<{ readError?: string; saved?: string; error?: string }>;
}) {
  const user = await requireUser(path);
  const db = await createClient();
  const [{ data, error }, params, events] = await Promise.all([
    process.env.NODE_ENV === "development" && !process.env.SUPABASE_SECRET_KEY
      ? db.rpc("my_email_updates")
      : db.rpc("current_email_updates"),
    searchParams,
    eventInbox(user.sub).catch(() => null),
  ]);
  return (
    <AdminPage title="Notifications">
      <section className="mb-6 rounded-xl border border-line bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-semibold">Event updates</h2>
          <Link href="/events" className="text-sm font-semibold text-brand-700">
            All events
          </Link>
        </div>
        {params.readError && (
          <p role="alert">
            Unable to mark this update as read. Refresh and try again.
          </p>
        )}
        {!events && (
          <p role="alert">Event updates are temporarily unavailable.</p>
        )}
        {events?.length === 0 && (
          <p className="mt-3 text-sm text-body">
            Upcoming shows and workshops will appear here.
          </p>
        )}
        <ul className="divide-y divide-line">
          {events?.map((e) => (
            <li
              key={e.id}
              className="flex flex-wrap items-center justify-between gap-3 py-4"
            >
              <a
                className="min-w-0 space-y-1 wrap-anywhere"
                href={"/events/" + e.slug}
              >
                <p className="text-xs font-semibold text-brand-700">
                  {e.cancelled
                    ? "Cancelled"
                    : e.changed
                      ? "Schedule updated"
                      : e.unread
                        ? "New event"
                        : "Read"}
                </p>
                <h3 className="font-semibold text-ink-900">{e.title}</h3>
                <p className="text-sm text-body">
                  {formatEventWhen(e.starts_at, e.ends_at)}
                  {e.venue ? " · " + e.venue : ""}
                </p>
              </a>
              {e.unread && (
                <form action={markRead}>
                  <input name="id" type="hidden" value={e.id} />
                  <input name="version" type="hidden" value={e.updated_at} />
                  <button className="min-h-11 cursor-pointer rounded-lg border border-line px-4 text-sm font-semibold text-brand-700">
                    Mark as read
                  </button>
                </form>
              )}
            </li>
          ))}
        </ul>
      </section>
      <section className="max-w-xl space-y-4 rounded-xl border border-line bg-white p-5">
        <h2 className="text-lg font-semibold">Email updates</h2>
        <p className="text-sm text-body break-words">
          Voting rounds, live shows and masterclasses at {user.email}
        </p>
        {error ? (
          <p role="alert">Check that your email is verified and refresh.</p>
        ) : (
          <form action={save} className="space-y-4">
            <FormChallenge action="preferences" />
            <p role="status" className="text-sm font-semibold">
              {params.saved === "1" ? "Saved · " : ""}
              {data ? "Subscribed" : "Not subscribed"}
            </p>
            {params.error && <p role="alert">Unable to save. Try again.</p>}
            <button
              className="min-h-11 rounded-lg bg-brand-600 px-4 text-sm font-semibold text-white"
              type="submit"
              name="updates"
              value={data ? "off" : "on"}
            >
              {data ? "Unsubscribe" : "Subscribe to updates"}
            </button>
          </form>
        )}
      </section>
    </AdminPage>
  );
}
