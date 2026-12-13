import { requireUser } from "@/lib/auth";
import { createClient } from "@/lib/console-supabase/server";
import { AdminPage } from "@/components/admin/ui";
import { SessionCard } from "./session";
export default async function MyClasses({
  searchParams,
}: {
  searchParams: Promise<{ session?: string }>;
}) {
  const user = await requireUser("/dashboard/classes");
  const db = await createClient();
  const [classes, people] = await Promise.all([
    db.rpc("available_classes"),
    db.from("enrollments").select("*").eq("member_id", user.sub),
  ]);
  const { session } = await searchParams;
  const enrolled = new Map((people.data ?? []).map((e) => [e.class_id, e]));
  const priority = (id: string) =>
    id === session ? 2 : enrolled.has(id) ? 1 : 0;
  return (
    <AdminPage
      title="Masterclasses"
      hint="Your sessions, registrations and payment updates."
    >
      {classes.error || people.error ? (
        <p role="alert">Unable to load sessions. Please try again.</p>
      ) : !classes.data.length ? (
        <p className="rounded-xl border border-line bg-white p-8">
          No sessions are open yet.
        </p>
      ) : (
        <div className="grid items-start gap-5 xl:grid-cols-2">
          {classes.data
            .sort((a, b) => priority(b.id) - priority(a.id))
            .map((c) => (
              <SessionCard key={c.id} session={c} entry={enrolled.get(c.id)} />
            ))}
        </div>
      )}
    </AdminPage>
  );
}
