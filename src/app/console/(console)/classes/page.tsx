import { AdminPage } from "@/components/admin/ui";
import { createClient } from "@/lib/console-supabase/server";
import { Classes } from "./classes";
export default async function ClassesPage({
  searchParams,
}: {
  searchParams: Promise<{ edit?: string }>;
}) {
  const db = await createClient();
  const { edit } = await searchParams;
  const [can, classes, people] = await Promise.all([
    db.rpc("can_edit"),
    db
      .from("masterclasses")
      .select("*")
      .order("created_at", { ascending: false }),
    db.from("enrollments").select("class_id,status"),
  ]);
  return (
    <AdminPage
      title="Masterclasses"
      hint="Publish recordings and live sessions for The Skills Advantage."
    >
      {!can.data ? (
        <p>Only owners and editors can manage classes.</p>
      ) : classes.error || people.error ? (
        <p role="alert">Unable to load classes.</p>
      ) : (
        <Classes
          items={classes.data}
          people={people.data}
          key={edit}
          selected={edit}
        />
      )}
    </AdminPage>
  );
}
