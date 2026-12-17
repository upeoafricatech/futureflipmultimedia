import { OfflinePanel } from "./offline";
import { Diagnostics } from "../payments/monitor";
import { PaymentMethod } from "@/components/billing/PaymentMethod";
import {
  AdminPage,
  Panel,
  Field,
  AdminBtn,
  inputClass,
} from "@/components/admin/ui";
import { BillingDesk } from "@/components/admin/BillingDesk";
import { billingCards } from "@/lib/billing";
import { getStaff } from "@/lib/cms";
import {
  accountOrigin,
  checkoutMode,
  gateway,
  paymentMode,
  saveGateway,
} from "@/lib/ticket-gateway";
import { modes } from "@/lib/monime";
import { z } from "zod";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { ArrowUpRight, ShieldCheck, Webhook } from "lucide-react";

async function save(form: FormData) {
  "use server";
  const staff = await getStaff();
  if (staff?.role !== "owner") throw Error("Not permitted");
  const field = z.string().trim().max(4096);
  const values = z
    .object({
      mode: modes,
      space: field,
      token: field,
      secret: field,
      enabled: z.literal("on").optional(),
    })
    .parse(Object.fromEntries(form));
  const error = await saveGateway(values.mode, !!values.enabled, values).catch(
    () => "Unable to save payment settings.",
  );
  revalidatePath("/console/billing");
  redirect(
    "/console/billing?mode=" +
      values.mode +
      "&message=" +
      encodeURIComponent(error || "Settings saved"),
  );
}
export default async function BillingPage({
  searchParams,
}: {
  searchParams: Promise<{ offline?: string; mode?: string; message?: string }>;
}) {
  const staff = await getStaff();
  if (staff?.role !== "owner")
    return (
      <AdminPage title="Billing">
        Only the owner can configure payment methods.
      </AdminPage>
    );
  const params = await searchParams;
  const active = paymentMode();
  const mode = modes.catch(active).parse(params.mode);
  const [cards, config] = await Promise.all([billingCards(), gateway(mode)]);
  const origin = accountOrigin();
  const ready = mode === active && (await checkoutMode()) === mode;
  const label = mode === "sandbox" ? "Sandbox" : "Live";
  return (
    <AdminPage title="Billing">
      <div className="space-y-7">
        <OfflinePanel result={params.offline} />
        <Panel
          title={<PaymentMethod method="Monime" label="Monime checkout" />}
        >
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.8fr)] lg:gap-10">
            <form
              key={mode}
              action={save}
              autoComplete="off"
              className="min-w-0 space-y-4"
            >
              <div className="flex gap-1 rounded-md bg-surface-2 p-1">
                {modes.options.map((m) => (
                  <a
                    key={m}
                    aria-current={mode === m ? "page" : undefined}
                    href={"/console/billing?mode=" + m}
                    className={
                      "flex-1 rounded-sm py-3 text-center text-sm font-semibold " +
                      (mode === m ? "bg-night text-paper" : "text-body")
                    }
                  >
                    {m === "sandbox" ? "Sandbox" : "Live"}
                  </a>
                ))}
              </div>
              <input type="hidden" name="mode" value={mode} />
              <fieldset className="space-y-4" disabled={!config}>
                <Field label="Space ID">
                  <input
                    className={inputClass}
                    name="space"
                    placeholder={
                      config?.keys
                        ? "Saved · enter all fields to replace"
                        : "spc-…"
                    }
                    autoComplete="off"
                  />
                </Field>
                <Field label="Access token">
                  <input
                    className={inputClass}
                    type="password"
                    autoComplete="new-password"
                    name="token"
                    placeholder={mode === "sandbox" ? "mon_test_…" : "mon_…"}
                  />
                </Field>
                <Field label="Webhook signing secret">
                  <input
                    className={inputClass}
                    type="password"
                    autoComplete="new-password"
                    name="secret"
                    placeholder="HMAC-SHA256"
                  />
                </Field>
                <label className="flex items-center gap-3 text-sm font-semibold">
                  <input
                    type="checkbox"
                    name="enabled"
                    defaultChecked={config?.enabled}
                  />
                  Enable {mode} checkout
                </label>
              </fieldset>
              <AdminBtn type="submit" disabled={!config}>
                Save {mode} settings
              </AdminBtn>
              {params.message && (
                <p role="status" className="text-sm">
                  {params.message.slice(0, 120)}
                </p>
              )}
            </form>
            <aside className="min-w-0 self-start rounded-md border border-line bg-surface-2 px-5 text-sm text-body">
              <div className="space-y-2 py-5">
                <h2 className="flex flex-wrap items-center gap-2 font-semibold text-ink-900">
                  <ShieldCheck size={18} aria-hidden />
                  {label} checkout
                  <span className="ml-auto rounded-sm border border-line bg-white px-2 py-1 text-xs text-brand-700">
                    {ready
                      ? "Active"
                      : config?.keys
                        ? "Inactive"
                        : "Not connected"}
                  </span>
                </h2>
                <p className="text-sm leading-relaxed">
                  {mode === "sandbox"
                    ? "Test checkout requires an isolated sandbox database. Test tickets cannot be used for admission."
                    : "Verified payments issue tickets, count votes and unlock Masterclasses."}
                </p>
                {!config && (
                  <p className="text-xs">Editing is currently unavailable.</p>
                )}
              </div>
              <Diagnostics mode={mode} />
              {origin && (
                <div className="space-y-3 border-t border-line py-5">
                  <h3 className="flex items-center gap-2 font-semibold text-ink-900">
                    <Webhook size={17} aria-hidden />
                    Webhook URL
                  </h3>
                  <code className="block rounded-sm border border-line bg-white p-3 text-xs break-all">
                    {origin}/api/webhooks/monime/{mode}
                  </code>
                </div>
              )}
              <div className="space-y-3 border-t border-line py-5">
                <h3 className="font-semibold text-ink-900">Monime account</h3>
                <a
                  href="https://auth.monime.io/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 font-semibold text-brand-700 hover:underline"
                >
                  Sign in or create an account{" "}
                  <ArrowUpRight size={16} aria-hidden />
                </a>
              </div>
            </aside>
          </div>
        </Panel>
        <h2 className="text-lg font-semibold">Invoice payments</h2>
        <BillingDesk cards={cards} />
      </div>
    </AdminPage>
  );
}
