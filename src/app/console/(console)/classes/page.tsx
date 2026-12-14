import { z } from "zod";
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
  const [can, classes, report, people] = await Promise.all([
    db.rpc("can_edit"),
    db
      .from("masterclasses")
      .select("*")
      .order("created_at", { ascending: false }),
    db.rpc("learning_report"),
    db.from("enrollments").select("class_id"),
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
          people={[...new Set(people.data.map((p) => p.class_id))]}
          reports={
            z
              .array(
                z.object({
                  class_id: z.uuid(),
                  confirmed: z.number(),
                  started: z.number(),
                  completed: z.number(),
                  attended: z.number(),
                }),
              )
              .safeParse(report.data).data
          }
          key={edit}
          selected={edit}
        />
      )}
    </AdminPage>
  );
}
