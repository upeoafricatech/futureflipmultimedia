import "server-only";
import { createClient as serviceClient } from "@supabase/supabase-js";
import { createPublicClient } from "@/lib/console-supabase/server";
import { createClient } from "@/lib/supabase/server";
import type { Database } from "./database.types";
import { protectionRequired } from "./turnstile";
type Actions = Database["public"]["Functions"];
type MemberAction =
  | "cast_vote"
  | "enroll_class"
  | "submit_class_payment"
  | "book_event_pass"
  | "my_email_updates";

// Never attach the request cookie jar to a privileged client.
export function formsService() {
  const secret = process.env.SUPABASE_SECRET_KEY;
  if (!secret && !protectionRequired()) return null; // local, pre-migration only
  if (!secret) throw Error("Missing form service credentials");
  return serviceClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, secret, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
}

export async function submitPublic(
  fields: Actions["submit_public_form"]["Args"],
) {
  const db = formsService();
  return db
    ? db.rpc("submit_public_form", fields)
    : createPublicClient().rpc("submit_public_form", fields);
}
export async function memberForm<T extends MemberAction>(
  member: string,
  action: T,
  fields: Actions[T]["Args"],
) {
  const db = formsService();
  if (db)
    return db.rpc("verified_member_form", {
      p_member: member,
      p_action: action,
      p_fields: fields,
    });
  return (await createClient()).rpc(action, fields);
}
