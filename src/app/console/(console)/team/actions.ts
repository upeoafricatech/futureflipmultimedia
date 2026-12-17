"use server";

import { z } from "zod";
import { getStaff } from "@/lib/cms";
import { createClient } from "@/lib/console-supabase/server";

const role = z.enum(["pending", "owner", "editor", "sales"]);
const change = z.object({ id: z.uuid(), previous: role, next: role });

export async function changeStaffRole(input: unknown) {
  const parsed = change.safeParse(input);
  if (!parsed.success) return "Invalid role change.";
  if ((await getStaff())?.role !== "owner") return "Owner access required.";
  const { id, previous, next } = parsed.data;
  const client = await createClient();
  // Use the owner's session so RLS, audit and last-owner protections apply.
  const { data } = await client
    .from("console_profiles")
    .update({ role: next })
    .eq("id", id)
    .eq("role", previous)
    .select("role")
    .maybeSingle();
  if (data?.role === next) return null;

  // A lost response can follow a committed write. Read back before reporting failure.
  const { data: current } = await client
    .from("console_profiles")
    .select("role")
    .eq("id", id)
    .maybeSingle();
  if (current?.role === next) return null;
  if (!current)
    return "Could not confirm access. Refresh Team before trying again.";
  return current.role === previous
    ? "Role unchanged. Check your permissions and try again."
    : "Another owner changed this role. Review the current role before trying again.";
}
