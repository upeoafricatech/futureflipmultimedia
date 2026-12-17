"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getStaff } from "@/lib/cms";
import { createClient } from "@/lib/console-supabase/server";
import { formsService } from "@/lib/verified-forms";
import { gateway, reconcile, reconcileOrange } from "@/lib/ticket-gateway";
import { testGateway } from "@/lib/monime";
import { sendHtml, escapeHtml } from "@/lib/notify";
import { receiptPdf } from "@/lib/receipt";
import { loadPayments } from "./data";
import { operationInput, job } from "./operation-model";
const messages: Record<string, string> = {
  connected: "Connected. Monime accepted the read-only request.",
  denied:
    "Monime denied access. Check the Space, token and checkout read permission.",
  unavailable:
    "The provider could not be reached or returned an unexpected response.",
  unconfigured: "Save valid credentials for this environment in Billing.",
  accepted: "Email accepted for delivery with the receipt attached.",
  pending: "Still awaiting payment. No changes made.",
  completed: "Payment confirmed and order fulfilled.",
  expired: "Checkout expired. The customer can try again.",
  cancelled: "Checkout cancelled. The customer can try again.",
  exception:
    "Payment received but fulfilment needs attention. Contact the buyer.",
};
export async function runOperation(raw: unknown) {
  const { data: input } = operationInput.safeParse(raw);
  if (!input || (await getStaff())?.role !== "owner")
    return { error: "Owner access required." };
  const service = formsService();
  if (!service) return { error: "Payment service unavailable." };
  const db = await createClient();
  const { data, error } = await db.rpc("start_gateway_action", {
    p_action: input.action,
    p_target: input.target,
  });
  const record = job.safeParse(data).data;
  if (error || !record)
    return {
      error:
        error?.message === "cooldown"
          ? input.action === "receipt"
            ? "Wait a minute before resending this receipt."
            : "Wait 15 seconds before checking again."
          : "Refresh to check the current order and your access.",
    };
  let result = "failed";
  try {
    if (input.action === "receipt") {
      const row = (await loadPayments({ code: input.target }, 1))?.rows[0];
      if (
        row &&
        row.code === input.target &&
        row.revision === input.revision &&
        row.email === record.email &&
        z.email().safeParse(row.email).success &&
        row.email &&
        ["paid", "refunded"].includes(row.status)
      ) {
        const heading =
          row.status === "refunded"
            ? "Your refund receipt"
            : "Your payment receipt";
        const sent = await sendHtml({
          to: row.email,
          subject: heading,
          heading,
          preview: "Your FutureFlip receipt is attached.",
          body:
            escapeHtml(row.title + " · " + row.code) +
            "<br/>Your PDF receipt is attached.",
          receipt: {
            filename: row.code + ".pdf",
            content: Buffer.from(await receiptPdf(row)),
          },
        });
        if (sent.id) result = "accepted";
      }
    } else if (record.session?.startsWith("om-")) {
      result = (await reconcileOrange(record.session.slice(3))) ?? "failed";
    } else if (record.mode) {
      const keys = (await gateway(record.mode))?.keys;
      if (!keys) result = "unconfigured";
      else if (input.action === "test") result = await testGateway(keys);
      else if (record.session)
        result = await reconcile(keys, record.session, undefined, input.target);
    }
  } catch {
    result = "failed";
  }
  const finished = await Promise.resolve(
    service.rpc("finish_gateway_action", { p_id: record.id, p_result: result }),
  ).catch(() => null);
  revalidatePath("/console/payments");
  revalidatePath("/console/audit");
  revalidatePath("/console/billing");
  if (input.action === "check") {
    revalidatePath("/dashboard", "layout");
    revalidatePath("/guest");
    revalidatePath("/console", "layout");
    revalidatePath("/vote", "layout");
  }
  if (!finished || finished.error)
    return {
      error:
        "Could not log the outcome. Check the latest status before trying again.",
    };
  if (!messages[result])
    return {
      error:
        input.action === "receipt"
          ? "Email not confirmed. Check the recipient and email configuration."
          : "Verification failed. Check the session and credentials. No manual approval was made.",
    };
  return ["exception", "denied", "unconfigured", "unavailable"].includes(result)
    ? { error: messages[result] }
    : { message: messages[result] };
}
