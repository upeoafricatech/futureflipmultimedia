"use server";
import { z } from "zod";
import { revalidatePath } from "next/cache";
import { createClient as member } from "@/lib/supabase/server";
import { createClient as staff } from "@/lib/console-supabase/server";
import { formsService } from "@/lib/verified-forms";
import { booking, permit } from "@/lib/live";
import { invitation, finishRoom, report } from "@/lib/daily";
function refresh() {
  revalidatePath("/dashboard/classes");
  revalidatePath("/console/classes", "layout");
  revalidatePath("/dashboard");
}
export async function planSession(input: unknown) {
  const parsed = booking.safeParse(input);
  if (!parsed.success) return "Check the date, duration and title.";
  const { course, title, start, minutes, count } = parsed.data;
  const db = await staff();
  if (!(await db.rpc("can_edit")).data) return "Editor access required.";
  const { error } = await db.rpc("plan_live_class", {
    p_class: course,
    p_title: title,
    p_start: start,
    p_minutes: minutes,
    p_count: count,
  });
  if (error)
    return error.code === "23505"
      ? "A session already starts at that time."
      : "Choose a future start and check that the class is active.";
  refresh();
  return "";
}
const request = z.object({
  id: z.uuid(),
  editor: z.boolean(),
  action: z.enum(["host", "join", "open", "stop", "cancel", "sync"]),
});
async function reconcile(id: string) {
  const service = formsService();
  if (!service) throw Error("Attendance service unavailable");
  const rows = await report(id);
  const { error } = await service.rpc("record_live_report", {
    p_id: id,
    p_rows: rows,
  });
  if (error) throw Error("Unable to save attendance");
}
export async function liveAction(input: unknown): Promise<{
  error?: string;
  ticket?: { url: string; token: string };
  notice?: string;
}> {
  const parsed = request.safeParse(input);
  if (!parsed.success) return { error: "Invalid session." };
  const { id, editor, action } = parsed.data;
  if (
    (!editor && action !== "join" && action !== "sync") ||
    (editor && action === "join")
  )
    return { error: "Check your account." };
  const db = await (editor ? staff() : member());
  const allowed = editor
    ? await db.rpc("can_edit")
    : await db.rpc("is_active_member");
  if (!allowed.data) return { error: "Sign in again to continue." };
  if (action !== "cancel" && !process.env.DAILY_API_KEY?.trim())
    return {
      error: editor
        ? "Configure DAILY_API_KEY to enable video calls."
        : "Live video is unavailable. Check back with your host.",
    };
  const access = (name: string) =>
    db.rpc("live_access", { p_id: id, p_action: name });
  try {
    const result = await access(action === "stop" ? "check-stop" : action);
    if (result.error)
      return {
        error:
          action === "sync"
            ? "Attendance is pending. Try again in a moment."
            : "Check your access and the scheduled time, then refresh.",
      };
    if (action === "host" || action === "join")
      return {
        ticket: await invitation(id, permit.parse(result.data), editor),
      };
    if (action === "stop") {
      await finishRoom(id);
      if ((await access("stop")).error) throw Error("Unable to end");
    }
    if (action === "stop" || action === "sync") {
      try {
        await reconcile(id);
      } catch {
        refresh();
        return {
          error:
            action === "stop"
              ? "Session ended. Refresh attendance shortly."
              : "Report unavailable. Retry shortly.",
        };
      }
    }
    refresh();
    return {
      notice:
        action === "sync"
          ? "Report checked. Recent visits may take a few minutes to appear."
          : undefined,
    };
  } catch {
    return { error: "Daily could not complete the request. Please retry." };
  }
}
