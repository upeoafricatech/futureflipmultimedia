import { getStaff } from "@/lib/cms";
import { createClient } from "@/lib/console-supabase/server";
import { offlineDraft } from "@/lib/offline";
import { methods } from "@/lib/voting";
import { AdminBtn, Panel, inputClass, Pill } from "@/components/admin/ui";
import { PaymentMethod } from "@/components/billing/PaymentMethod";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { Banknote } from "lucide-react";

async function saveOffline(form: FormData) {
  "use server";
  if ((await getStaff())?.role !== "owner")
    throw Error("Owner access required");
  const result = offlineDraft.safeParse(
    Object.fromEntries(
      methods.map((m) => [
        m,
        { enabled: form.get(m) === "on", instructions: form.get(m + "-note") },
      ]),
    ),
  );
  if (!result.success) redirect("/console/billing?offline=invalid#offline");
  const { error } = await (
    await createClient()
  ).rpc("save_offline_options", { p_options: result.data });
  revalidatePath("/console/billing");
  redirect(
    "/console/billing?offline=" + (error ? "error" : "saved") + "#offline",
  );
}

export async function OfflinePanel({ result }: { result?: string }) {
  const { data, error } = await (
    await createClient()
  )
    .from("billing_methods")
    .select("public_config")
    .eq("id", "offline")
    .maybeSingle();
  const config = offlineDraft.safeParse(data?.public_config).data;
  if (error || (data && !config))
    return <p role="alert">Offline settings unavailable. Refresh Billing.</p>;
  const count = methods.filter((m) => config?.[m].enabled).length;
  return (
    <section id="offline" className="scroll-mt-24">
      <Panel
        title={
          <span className="inline-flex items-center gap-2">
            <Banknote size={19} />
            Offline payments
          </span>
        }
        action={
          <Pill tone={count ? "success" : "neutral"}>
            {count ? count + " enabled" : config ? "Off" : "Not configured"}
          </Pill>
        }
      >
        <form action={saveOffline} className="grid gap-5">
          <p className="text-sm text-body">
            Choose the offline methods for all paid tickets, masterclasses and
            votes. These replace event-specific offline options and appear on
            new invoices. Confirm references in Payments before granting access.
          </p>
          <div className="grid gap-5 xl:grid-cols-3">
            {methods.map((m) => (
              <div key={m} className="grid min-w-0 gap-3">
                <label className="flex items-center justify-between gap-2 font-semibold">
                  <PaymentMethod method={m} />
                  <input
                    name={m}
                    type="checkbox"
                    className="size-5 accent-brand-600"
                    defaultChecked={config?.[m].enabled}
                  />
                </label>
                <label className="grid gap-1 text-xs text-body">
                  Public instructions
                  <textarea
                    name={m + "-note"}
                    rows={4}
                    maxLength={600}
                    className={inputClass + " h-auto resize-y text-sm"}
                    defaultValue={config?.[m].instructions}
                    placeholder={
                      m === "Cash"
                        ? "Where to pay and how to get a receipt"
                        : "USSD code, recipient number and registered name"
                    }
                  />
                </label>
              </div>
            ))}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p role="status" className="text-xs text-body">
              {result === "saved"
                ? "Offline methods saved."
                : result === "invalid"
                  ? "Enter instructions for every enabled method."
                  : result === "error"
                    ? "Could not save your settings. Try again."
                    : "Use public payment details only. Never include a PIN or password."}
            </p>
            <AdminBtn type="submit">Save offline payments</AdminBtn>
          </div>
        </form>
      </Panel>
    </section>
  );
}
