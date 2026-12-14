"use client";

import { useState, useTransition } from "react";
import { AdminBtn } from "@/components/admin/ui";
import { Modal } from "@/components/admin/studio/controls";
import { changeMemberAccess } from "./actions";

type Change = "member_role" | "member_suspension";

export function MemberControls({
  id,
  email,
  hasRole,
  suspended,
}: {
  id: string;
  email: string;
  hasRole: boolean;
  suspended: boolean;
}) {
  const [change, setChange] = useState<Change | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const roleLabel = hasRole ? "Revoke member role" : "Grant member role";
  const suspensionLabel = suspended ? "Restore account" : "Suspend account";
  const isRole = change === "member_role";
  const label = isRole ? roleLabel : suspensionLabel;

  function choose(next: Change) {
    setError(null);
    setChange(next);
  }

  function submit() {
    if (!change) return;
    startTransition(async () => {
      const error = await changeMemberAccess({
        member: id,
        change,
        enabled: isRole ? !hasRole : !suspended,
      });
      if (error) setError(error);
      else setChange(null);
    });
  }

  return (
    <div className="flex flex-wrap gap-2">
      <AdminBtn variant="ghost" onClick={() => choose("member_role")}>
        {roleLabel}
      </AdminBtn>
      <AdminBtn variant="ghost" onClick={() => choose("member_suspension")}>
        {suspensionLabel}
      </AdminBtn>
      <Modal
        open={change !== null}
        onClose={() => {
          if (!pending) setChange(null);
        }}
        title={`${label}?`}
        footer={
          <>
            <AdminBtn
              variant="ghost"
              disabled={pending}
              onClick={() => setChange(null)}
            >
              Cancel
            </AdminBtn>
            <AdminBtn pending={pending} onClick={submit}>
              {label}
            </AdminBtn>
          </>
        }
      >
        <p className="break-all text-sm text-body">{email}</p>
        {error ? (
          <p role="alert" className="mt-3 text-sm text-body">
            {error}
          </p>
        ) : null}
      </Modal>
    </div>
  );
}
