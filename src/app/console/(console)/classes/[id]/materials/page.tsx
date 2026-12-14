import { z } from "zod";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { createClient } from "@/lib/console-supabase/server";
import { materials } from "@/lib/class-materials";
import { MaterialEditor } from "./editor";
export default async function ClassFiles({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const id = z.uuid().safeParse((await params).id);
  if (!id.success) notFound();
  const db = await createClient();
  const { data, error } = await db.rpc("class_materials", {
    p_class: id.data,
    p_editor: true,
  });
  if (error)
    return <p role="alert">Unable to load materials. Refresh to retry.</p>;
  const items = materials.safeParse(data);
  if (!items.success) notFound();
  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <Link
        href="/console/classes"
        className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-brand-600"
      >
        <ChevronLeft size={16} />
        Masterclasses
      </Link>
      <header>
        <p className="font-semibold text-brand-600">{items.data.title}</p>
        <h1 className="text-3xl font-semibold">Learning materials</h1>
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
            aria-current={label === "Materials" ? "page" : undefined}
            className="inline-flex min-h-11 items-center border-b-2 border-transparent px-2 aria-[current=page]:border-brand-600 aria-[current=page]:text-brand-700"
            href={href}
          >
            {label}
          </Link>
        ))}
      </nav>
      <MaterialEditor course={id.data} items={items.data} />
    </div>
  );
}
