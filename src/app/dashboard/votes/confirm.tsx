"use client";
import { TurnstileField } from "@/components/security/TurnstileField";
import { paymentOptions, type Offline } from "@/lib/offline";
import { useState, useTransition } from "react";
import { Share2 } from "lucide-react";
import { AdminBtn } from "@/components/admin/ui";
import { Thumb } from "@/components/admin/studio/Thumb";
import { feeLabel, sessionTime } from "@/lib/programmes";
import { PaymentChoices } from "@/components/billing/PaymentMethod";
import { CheckoutChoices } from "@/components/billing/CheckoutChoices";
import { launchCheckout } from "@/components/billing/hosted-actions";
import type { Mode } from "@/lib/monime";

import { type Round } from "@/lib/voting";
import { guestVote } from "@/app/(public)/guest/actions";
import { submitVote } from "./actions";

export function Confirmation({
  guest = false,
  offline,
  mode,
  round: r,
  choice: c,
}: {
  guest?: boolean;
  offline: Offline;
  mode: Mode | null;
  round: Round;
  choice: Round["choices"][number];
}) {
  const [manual, choose] = useState("");
  const options = paymentOptions(!!mode, offline, r.currency !== "SLE");
  const chosen = options.includes(manual) ? manual : (options[0] ?? "");
  const [error, message] = useState("");
  const [token, setToken] = useState("");
  const [busy, start] = useTransition();
  if (r.fee > 0 && !options.length)
    return (
      <div className="space-y-3">
        <p>
          {c.name} · {feeLabel(r.fee, r.currency)}
        </p>
        <PaymentChoices methods={["Monime"]} enabled={[]} />
        <p role="status">
          Voting payments are unavailable. Please try again later.
        </p>
      </div>
    );
  return (
    <form
      className="space-y-4 text-sm"
      onSubmit={(e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        start(async () => {
          try {
            if (chosen === "Monime" && r.fee > 0) {
              const res = await launchCheckout(
                {
                  kind: "vote",
                  target: r.id,
                  pick: c.id,
                  revision: r.revision,
                  price: r.fee,
                  guest,
                },
                token,
              );
              if (res.url) window.location.assign(res.url);
              else message(res.error ?? "Checkout unavailable.");
              return;
            }
            message(
              await (guest ? guestVote : submitVote)(
                {
                  p_round: r.id,
                  p_revision: r.revision,
                  p_contestant: c.id,
                  p_method: f.get("method"),
                  p_reference: f.get("reference"),
                },
                token,
              ),
            );
          } catch {
            message("Connection interrupted. Refresh to check your vote.");
          }
        });
      }}
    >
      <div className="flex items-center gap-4">
        <Thumb src={c.photo} alt={c.alt ?? ""} className="h-24 w-20" />
        <div className="min-w-0 break-words">
          <h3 className="text-lg font-semibold">{c.name}</h3>
          <p>One vote · {feeLabel(r.fee, r.currency)}</p>
          <p>Closes {sessionTime(r.closes_at)}</p>
        </div>
      </div>
      {r.fee > 0 && (
        <CheckoutChoices
          options={options}
          offline={offline}
          mode={mode}
          chosen={chosen}
          choose={choose}
          instructions={r.instructions}
        />
      )}
      <label className="flex items-start gap-3">
        <input
          type="checkbox"
          required
          className="size-5 shrink-0 accent-brand-500"
        />
        I confirm this choice is final and I can vote only once in this round.
      </label>
      {error && (
        <p role="alert" className="text-red-700">
          {error}
        </p>
      )}
      <TurnstileField
        action="vote"
        onToken={setToken}
        resetSignal={busy ? 1 : 0}
      />
      <AdminBtn pending={busy} type="submit" className="h-11">
        {chosen === "Monime"
          ? "Continue to Monime"
          : r.fee
            ? "Submit paid vote"
            : "Confirm vote"}
      </AdminBtn>
    </form>
  );
}

export function ShareRound({ id }: { id: string }) {
  const [note, set] = useState("");
  return (
    <>
      <AdminBtn
        variant="ghost"
        icon={<Share2 />}
        onClick={async () => {
          const url = new URL(
            "/vote/" + id,
            process.env.NEXT_PUBLIC_SITE_URL || window.location.origin,
          ).href;
          try {
            if (navigator.share)
              await navigator.share({ title: "FutureFlip voting", url });
            else {
              await navigator.clipboard.writeText(url);
              set("Link copied");
            }
          } catch {
            set(url);
          }
        }}
      >
        Share round
      </AdminBtn>
      <p className="break-all text-sm">{note}</p>
    </>
  );
}
