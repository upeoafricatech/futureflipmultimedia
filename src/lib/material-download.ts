import "server-only";
import { z } from "zod";
import { createClient as memberClient } from "@/lib/supabase/server";
import { createClient as consoleClient } from "@/lib/console-supabase/server";
import { formsService } from "@/lib/verified-forms";
import { formats, material } from "./class-materials";

const query = z.object({ course: z.uuid(), file: z.uuid() });
const index = z.object({
  files: z.array(material.extend({ key: z.string() })),
});
const headers = {
  "Cache-Control": "private, no-store, max-age=0",
  "X-Content-Type-Options": "nosniff",
  "Content-Security-Policy": "sandbox; default-src 'none'",
};
export async function downloadMaterial(request: Request, editor: boolean) {
  const input = query.safeParse(
    Object.fromEntries(new URL(request.url).searchParams),
  );
  const denied = () =>
    new Response(
      "This file is unavailable. Return to the class and refresh your access.",
      { status: 404, headers },
    );
  if (!input.success) return denied();
  const { course, file } = input.data;
  try {
    const db = await (editor ? consoleClient() : memberClient());
    const { data, error } = await db.rpc("class_materials", {
      p_class: course,
      p_editor: editor,
    });
    const item = index.safeParse(data).data?.files.find((f) => f.id === file);
    if (
      error ||
      !item ||
      !item.key.startsWith(course + "/") ||
      !item.key.endsWith("/" + file + "." + item.extension) ||
      item.key.includes("..")
    )
      return denied();
    const storage = formsService();
    if (!storage) throw Error("Storage unavailable");
    const result = await storage.storage
      .from("class-materials")
      .download(item.key);
    if (result.error || result.data.size !== item.bytes)
      throw Error("Transfer unavailable");
    const filename =
      (item.label.replace(/[^a-zA-Z0-9_-]+/g, "-").replace(/^-+|-+$/g, "") ||
        "FutureFlip") +
      "." +
      item.extension;
    return new Response(result.data.stream(), {
      headers: {
        ...headers,
        "Content-Type": formats[item.extension],
        "Content-Length": String(item.bytes),
        "Content-Disposition": 'attachment; filename="' + filename + '"',
      },
    });
  } catch {
    return new Response("Download interrupted. Please try again.", {
      status: 503,
      headers,
    });
  }
}
