import { z } from "zod";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getStaff } from "@/lib/cms";
import { orangeSettings, setOrange } from "@/lib/orange";
import { accountOrigin, checkoutEnvironment } from "@/lib/ticket-gateway";
import { modes } from "@/lib/monime";
import { AdminBtn, Panel, Pill } from "@/components/admin/ui";
import { PaymentMethod } from "@/components/billing/PaymentMethod";

async function save(form: FormData) {
  "use server";
  if ((await getStaff())?.role !== "owner") throw Error("Owner required");
  const { mode, enabled } = z
    .object({ mode: modes, enabled: z.literal("on").optional() })
    .parse(Object.fromEntries(form));
  if (mode !== (await checkoutEnvironment()) || (enabled && !accountOrigin()))
    throw Error("Invalid environment");
  const ok = await setOrange(mode, !!enabled).then(
    () => true,
    () => false,
  );
  revalidatePath("/console/billing");
  redirect("/console/billing?orange=" + (ok ? "saved" : "error") + "#orange");
}
export async function OrangePanel({ result }: { result?: string }) {
  const mode = await checkoutEnvironment();
  const config = mode ? await orangeSettings(mode) : null;
  const available = config?.installed && config.ready && !!accountOrigin();
  const active = available && config.enabled;
  return (
    <section id="orange" className="scroll-mt-24">
      <Panel
        title={
          <PaymentMethod method="Orange Web" label="Orange Money Web Payment" />
        }
        action={
          <Pill tone={active ? "success" : "neutral"}>
            {active ? "Active" : available ? "Off" : "Setup required"}
          </Pill>
        }
      >
        <form action={save} className="space-y-4">
          <p className="text-sm text-body">
            Direct Orange checkout for tickets, votes and masterclasses. Orange
            confirms each payment automatically.
          </p>
          {!available && (
            <p className="text-xs text-body">
              {!config?.installed
                ? "Install the Orange billing migration first."
                : !config.ready
                  ? "Configure the " +
                    mode +
                    " Orange merchant credentials and payment settings on the server."
                  : "Set an HTTPS account origin."}
            </p>
          )}
          <input type="hidden" name="mode" value={mode ?? ""} />
          <label className="flex items-center gap-3 text-sm font-semibold">
            <input
              type="checkbox"
              name="enabled"
              defaultChecked={config?.enabled}
              disabled={!available && !config?.enabled}
            />
            Enable {mode} Orange Money checkout
          </label>
          <div className="flex flex-wrap items-center gap-4">
            <AdminBtn type="submit" disabled={!available && !config?.enabled}>
              Save Orange settings
            </AdminBtn>
            <a
              href="https://developer.orange.com/products/payment/apply-orange-money/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm font-semibold text-brand-700 underline"
            >
              Apply for merchant access
            </a>
          </div>
          {result && (
            <p role="status" className="text-sm">
              {result === "saved"
                ? "Settings saved"
                : "Could not save Orange settings"}
            </p>
          )}
        </form>
      </Panel>
    </section>
  );
}
