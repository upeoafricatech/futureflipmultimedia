import { OrangePanel } from "./orange";
import { OfflinePanel } from "./offline";
import { Diagnostics } from "../payments/monitor";
import { PaymentMethod } from "@/components/billing/PaymentMethod";
import { AdminPage, Panel } from "@/components/admin/ui";
import { BillingDesk } from "@/components/admin/BillingDesk";
import { billingCards } from "@/lib/billing";
import { getStaff } from "@/lib/cms";
import {
  accountOrigin,
  checkoutMode,
  checkoutEnvironment,
  gateway,
  paymentMode,
} from "@/lib/ticket-gateway";
import { modes } from "@/lib/monime";
import { MonimeForm } from "./monime-form";
import { ArrowUpRight, ShieldCheck, Webhook } from "lucide-react";

export default async function BillingPage({
  searchParams,
}: {
  searchParams: Promise<{ orange?: string; offline?: string; mode?: string }>;
}) {
  const staff = await getStaff();
  if (staff?.role !== "owner")
    return (
      <AdminPage title="Billing">
        Only the owner can configure payment methods.
      </AdminPage>
    );
  const params = await searchParams;
  const active = await checkoutEnvironment();
  const mode = modes.catch(active ?? paymentMode()).parse(params.mode);
  const [cards, config] = await Promise.all([billingCards(), gateway(mode)]);
  const origin = accountOrigin();
  const blocked = !config
    ? "Cannot read Billing settings."
    : !config.enabled
      ? "Enable checkout and save to offer Monime."
      : !config.keys
        ? "Save valid credentials for this environment."
        : !active
          ? "Could not verify the checkout environment."
          : mode !== active
            ? "This database accepts " + active + " payments only."
            : !origin
              ? "Set a valid HTTPS account origin for payment returns."
              : null;
  const ready = !blocked;
  const guestReady = ready && (await checkoutMode(true)) === mode;
  const label = mode === "sandbox" ? "Sandbox" : "Live";
  return (
    <AdminPage title="Billing">
      <div className="space-y-7">
        <OrangePanel result={params.orange} />
        <OfflinePanel result={params.offline} />
        <Panel
          title={<PaymentMethod method="Monime" label="Monime checkout" />}
        >
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.8fr)] lg:gap-10">
            <div className="min-w-0 space-y-4">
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
              <MonimeForm
                key={mode}
                mode={mode}
                available={!!config}
                enabled={!!config?.enabled}
                source={
                  config?.stored
                    ? config.keys
                      ? "billing"
                      : "unreadable"
                    : config?.keys
                      ? "environment"
                      : "empty"
                }
              />
            </div>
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
                {blocked ? (
                  <p className="text-sm font-semibold text-brand-700">
                    {blocked}
                  </p>
                ) : !guestReady ? (
                  <p className="text-xs">
                    Guest payments need a public HTTPS site URL.
                  </p>
                ) : null}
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
