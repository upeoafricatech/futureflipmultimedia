import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/console-supabase/server";
import { schedule } from "@/lib/live";
import { Planner, Sessions } from "@/components/live/sessions";
export default async function LivePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const id = z.uuid().safeParse((await params).id);
  if (!id.success) notFound();
  const db = await createClient();
  if (!(await db.rpc("can_edit")).data) notFound();
  const [course, events] = await Promise.all([
    db
      .from("masterclasses")
      .select("title,status")
      .eq("id", id.data)
      .maybeSingle(),
    db.rpc("live_schedule", { p_class: id.data, p_editor: true }),
  ]);
  if (!course.data) notFound();
  const list = schedule.safeParse(events.data);
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <Link href="/console/classes" className="font-semibold text-brand-600">
        Back to masterclasses
      </Link>
      <header>
        <p className="font-semibold text-brand-600">{course.data.title}</p>
        <h1 className="text-3xl font-semibold">Live sessions</h1>
      </header>
      <nav
        aria-label="Course tools"
        className="flex flex-wrap gap-2 border-b border-line text-sm font-semibold"
      >
        {[
          ["Curriculum", "/console/classes?edit=" + id.data],
          ["Materials", "/console/classes/" + id.data + "/materials"],
          ["Live sessions", "/console/classes/" + id.data + "/live"],
        ].map(([label, href]) => (
          <Link
            key={label}
            aria-current={label === "Live sessions" ? "page" : undefined}
            className="inline-flex min-h-11 items-center border-b-2 border-transparent px-2 aria-[current=page]:border-brand-600 aria-[current=page]:text-brand-700"
            href={href}
          >
            {label}
          </Link>
        ))}
      </nav>
      {course.data.status !== "archived" && <Planner course={id.data} />}
      {list.success ? (
        <Sessions
          items={list.data}
          editor
          configured={!!process.env.DAILY_API_KEY?.trim()}
        />
      ) : (
        <p role="alert">Cannot load the session schedule.</p>
      )}
    </div>
  );
}
