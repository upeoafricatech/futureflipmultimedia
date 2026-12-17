"use client";
import { useState, useTransition } from "react";
import { Activity, Mail, RefreshCw } from "lucide-react";
import { AdminBtn } from "@/components/admin/ui";
import { Modal, Notice } from "@/components/admin/studio/controls";
import { runOperation } from "./operations";
import type { OperationInput } from "./operation-model";

export function OperationButton({
  input,
  recipient,
}: {
  input: OperationInput;
  recipient?: string;
}) {
  const [open, setOpen] = useState(false);
  const [busy, start] = useTransition();
  const [notice, set] = useState<{ message?: string; error?: string }>({});
  const [label, Icon] =
    input.action === "test"
      ? (["Test connection", Activity] as const)
      : input.action === "check"
        ? (["Check payment status", RefreshCw] as const)
        : (["Resend receipt", Mail] as const);
  function run() {
    set({});
    start(async () => {
      try {
        set(await runOperation(input));
      } catch {
        set({ error: "Connection interrupted. Refresh before trying again." });
      }
      setOpen(false);
    });
  }
  return (
    <div className="min-w-0 space-y-2 text-sm">
      <AdminBtn
        variant="ghost"
        disabled={busy}
        onClick={() => (input.action === "test" ? run() : setOpen(true))}
      >
        <Icon size={16} className={busy ? "motion-safe:animate-spin" : ""} />
        {busy ? "Working…" : label}
      </AdminBtn>
      <Modal
        open={open}
        title={label + "?"}
        onClose={() => {
          if (!busy) setOpen(false);
        }}
        footer={
          <>
            <AdminBtn
              disabled={busy}
              variant="ghost"
              onClick={() => setOpen(false)}
            >
              Cancel
            </AdminBtn>
            <AdminBtn pending={busy} onClick={run}>
              {label}
            </AdminBtn>
          </>
        }
      >
        <p className="text-body wrap-anywhere">
          {input.action === "receipt" ? (
            <>
              Send the PDF for <strong>{input.target}</strong> to{" "}
              <strong>{recipient}</strong>? This uses the saved customer
              address.
            </>
          ) : (
            "This checks the original session with the provider. A verified payment can issue a ticket, count a vote or unlock a class. The buyer will not be charged again."
          )}
        </p>
      </Modal>
      {(notice.message || notice.error) && (
        <div role="status">
          <Notice tone={notice.error ? "error" : "ok"}>
            {notice.message || notice.error}
          </Notice>
        </div>
      )}
    </div>
  );
}
