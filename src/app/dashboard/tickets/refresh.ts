"use server";
import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { createClient } from "@/lib/console-supabase/server";
import { gateway, reconcile } from "@/lib/ticket-gateway";
import { modes } from "@/lib/monime";
export async function refreshCheckout(id: string) {
  const member = await requireUser("/dashboard/tickets");
  if (!z.uuid().safeParse(id).success) return false;
  const db = await createClient();
  const { data } = await db
    .from("event_passes")
    .select("state,checkout_mode,checkout_session")
    .eq("id", id)
    .eq("member_id", member.sub)
    .maybeSingle();
  if (!data) return false;
  if (data.state !== "pending") return true;
  if (!data.checkout_session) return false;
  const g = await gateway(modes.parse(data.checkout_mode));
  if (!g?.keys) return false;
  return (await reconcile(g.keys, data.checkout_session)) !== "pending";
}
