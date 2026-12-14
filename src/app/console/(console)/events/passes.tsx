import { PaymentMethod } from "@/components/billing/PaymentMethod";
import { notifyGuest } from "@/lib/guest";
import { AdminBtn } from "@/components/admin/ui";
import { createClient } from "@/lib/console-supabase/server";
import { getStaff } from "@/lib/cms";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { ticketPrice, ticketReference } from "@/lib/tickets";
import { formatEventWhen } from "@/components/events/utils";
import type { Database } from "@/lib/database.types";
import Link from "next/link";

async function processPass(id: string, action: string) {
  "use server";
  const staff = await getStaff();
  if (
    !staff ||
    staff.role === "sales" ||
    !z.uuid().safeParse(id).success ||
    !z.enum(["approve", "reject", "checkin"]).safeParse(action).success
  )
    throw new Error("Not permitted");
  const db = await createClient();
  const { error } = await db.rpc("manage_event_pass", {
    p_pass: id,
    p_action: action,
  });
  if (error) redirect("/console/ticket/" + id + "?error=1");
  if (action !== "checkin") await notifyGuest("ticket", id);
  revalidatePath("/console/events", "layout");
  revalidatePath("/console/ticket/" + id);
  revalidatePath("/dashboard/tickets");
}
export function PassRow({
  pass: p,
  edit,
  scan = false,
}: {
  pass: Database["public"]["Tables"]["event_passes"]["Row"];
  edit: boolean;
  scan?: boolean;
}) {
  return (
    <div className="space-y-3 border-b border-line py-4 wrap-anywhere">
      <div className="flex flex-wrap items-center gap-3">
        <strong>
          {p.tier_name} · {ticketPrice(p.price_sle)}
        </strong>
        <span className="text-sm font-semibold text-brand-700">
          {p.demo ? "DEMO · No admission · " : ""}
          {p.state === "used"
            ? "Already checked in"
            : p.state === "issued"
              ? "Issued"
              : p.state === "pending"
                ? "Awaiting Monime"
                : p.state === "review"
                  ? "Payment review"
                  : "Rejected"}
        </span>
      </div>
      <p className="text-sm">
        {p.holder && <strong>{p.holder} · </strong>}
        {p.email}
      </p>
      <p className="font-mono text-xs">{ticketReference(p.id)}</p>
      {p.checkout_mode && (
        <p className="text-sm">
          <PaymentMethod method="Monime" /> · {p.checkout_mode} ·{" "}
          {p.checkout_session || "Session pending"}
        </p>
      )}
      {p.reference && (
        <p>
          {p.payment_method ? (
            <PaymentMethod method={p.payment_method} />
          ) : (
            "Reference"
          )}{" "}
          · {p.reference}
        </p>
      )}
      {p.checked_at && <p>{formatEventWhen(p.checked_at)}</p>}
      {edit && p.state === "review" && (
        <>
          <p className="text-sm">
            Check the amount and reference against your payment records before
            confirming.
          </p>
          <div className="flex flex-wrap gap-3">
            <form action={processPass.bind(null, p.id, "approve")}>
              <AdminBtn type="submit">Confirm payment</AdminBtn>
            </form>
            <form action={processPass.bind(null, p.id, "reject")}>
              <AdminBtn type="submit" variant="ghost">
                Reject reference
              </AdminBtn>
            </form>
          </div>
        </>
      )}
      {edit &&
        !p.demo &&
        p.state === "issued" &&
        (scan ? (
          <form action={processPass.bind(null, p.id, "checkin")}>
            <AdminBtn type="submit">
              {p.demo ? "Simulate check-in" : "Check in"}
            </AdminBtn>
          </form>
        ) : (
          <Link
            className="inline-block py-2 font-semibold text-brand-700"
            href={"/console/ticket/" + p.id}
          >
            Verify ticket
          </Link>
        ))}
    </div>
  );
}
