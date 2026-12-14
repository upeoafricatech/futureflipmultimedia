import "server-only";
import { getClaims } from "@/lib/auth";
import { guestDB, sessionDigest } from "@/lib/guest";
import { createClient } from "@/lib/supabase/server";
import { transactions } from "./customer-payments";

export async function paymentHistory(
  guest: boolean,
  p_code: string | null = null,
) {
  try {
    const token = guest ? await sessionDigest() : null;
    if (guest ? !token : !(await getClaims())) return null;
    const { data, error } = guest
      ? await guestDB().rpc("guest_payments", { token: token!, p_code })
      : await (await createClient()).rpc("member_payments", { p_code });
    if (error) return null;
    return transactions.parse(data);
  } catch {
    return null;
  }
}
