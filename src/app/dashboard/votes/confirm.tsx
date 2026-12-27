"use client";
import { paymentOptions, type Offline } from "@/lib/offline";
import { useState, useTransition } from "react";
import { Share2 } from "lucide-react";
import { AdminBtn } from "@/components/admin/ui";
import { Thumb } from "@/components/admin/studio/Thumb";
import { feeLabel, sessionTime } from "@/lib/programmes";
import { CheckoutChoices } from "@/components/billing/CheckoutChoices";
import { launchCheckout } from "@/components/billing/hosted-actions";
import { hosted, gatewayName, type Gateways } from "@/lib/offline";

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
  mode: Gateways | null;
  round: Round;
  choice: Round["choices"][number];
}) {
  const [manual, choose] = useState("");
  const options = paymentOptions(mode, offline, r.currency !== "SLE");
  const chosen = options.includes(manual) ? manual : (options[0] ?? "");
  const [error, message] = useState("");
  const [busy, start] = useTransition();
  if (r.fee > 0 && !options.length)
    return (
      <div className="space-y-3">
        <p>
          {c.name} · {feeLabel(r.fee, r.currency)}
        </p>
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
            if (hosted(chosen) && r.fee > 0) {
              const res = await launchCheckout({
                provider: chosen,
                kind: "vote",
                target: r.id,
                pick: c.id,
                revision: r.revision,
                price: r.fee,
                guest,
              });
              if (res.url) window.location.assign(res.url);
              else message(res.error ?? "Checkout unavailable.");
              return;
            }
            message(
              await (guest ? guestVote : submitVote)({
                p_round: r.id,
                p_revision: r.revision,
                p_contestant: c.id,
                p_method: f.get("method"),
                p_reference: f.get("reference"),
              }),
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
          mode={mode?.mode ?? null}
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
        {r.fee
          ? "I confirm this choice. Each vote needs a separate payment."
          : "I confirm my one free vote for this round. My choice is final."}
      </label>
      {error && (
        <p role="alert" className="text-red-700">
          {error}
        </p>
      )}
      <AdminBtn pending={busy} type="submit" className="h-11">
        {hosted(chosen) && r.fee > 0
          ? "Continue to " + gatewayName(chosen)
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
