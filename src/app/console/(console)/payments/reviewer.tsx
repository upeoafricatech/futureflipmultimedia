"use client";
import { useState, useTransition } from "react";
import { AdminBtn } from "@/components/admin/ui";
import { Modal, Notice } from "@/components/admin/studio/controls";
import { setReviewer } from "./actions";
export function Reviewer({
  id,
  email,
  enabled,
}: {
  id: string;
  email: string;
  enabled: boolean;
}) {
  const [open, toggle] = useState(false),
    [busy, start] = useTransition(),
    [error, fail] = useState("");
  const label = enabled ? "Revoke review access" : "Allow payment review";
  return (
    <>
      <AdminBtn
        variant="ghost"
        onClick={() => {
          fail("");
          toggle(true);
        }}
      >
        {label}
      </AdminBtn>
      <Modal
        open={open}
        title={label + "?"}
        onClose={() => {
          if (!busy) toggle(false);
        }}
        footer={
          <>
            <AdminBtn
              variant="ghost"
              disabled={busy}
              onClick={() => toggle(false)}
            >
              Cancel
            </AdminBtn>
            <AdminBtn
              disabled={busy}
              onClick={() =>
                start(async () => {
                  try {
                    const result = await setReviewer(id, !enabled);
                    if (result) fail(result);
                    else toggle(false);
                  } catch {
                    fail("Refresh to check the current permission.");
                  }
                })
              }
            >
              {label}
            </AdminBtn>
          </>
        }
      >
        <p className="text-sm wrap-anywhere">
          {email}{" "}
          {enabled
            ? "will lose access to the payment review queue."
            : "will be able to view pending manual payments and approve or reject references. Refunds and exports remain owner-only."}
        </p>
        {error && <Notice>{error}</Notice>}
      </Modal>
    </>
  );
}
