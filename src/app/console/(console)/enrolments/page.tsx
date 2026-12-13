import { AdminPage } from "@/components/admin/ui";
import { createClient } from "@/lib/console-supabase/server";
import { Registrations } from "./registrations";
export default async function Enrolments({
  searchParams,
}: {
  searchParams: Promise<{ class?: string; status?: string }>;
}) {
  const db = await createClient();
  const [can, people, classes] = await Promise.all([
    db.rpc("can_edit"),
    db
      .from("enrollments")
      .select("*")
      .order("created_at", { ascending: false }),
    db.from("masterclasses").select("id,title,status"),
  ]);
  const params = await searchParams;
  return (
    <AdminPage
      title="Enrolments"
      hint="Check payment references against your own records before confirming access."
    >
      {!can.data ? (
        <p>Only editors and owners can review payments.</p>
      ) : people.error || classes.error ? (
        <p role="alert">Unable to load enrolments.</p>
      ) : (
        <Registrations
          people={people.data}
          classes={classes.data}
          initial={params.class ?? ""}
          filter={params.status ?? ""}
        />
      )}
    </AdminPage>
  );
}
