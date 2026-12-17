"use client";
import { useActionState } from "react";
import { AdminBtn } from "@/components/admin/ui";
import { save } from "./actions";
export function Submit({
  action,
  id,
  children,
  label,
  confirm,
  variant,
}: {
  action: string;
  id?: string;
  children?: React.ReactNode;
  label: string;
  confirm?: string;
  variant?: "ghost" | "primary";
}) {
  const [state, submit, busy] = useActionState(save, "");
  return (
    <form
      className="grid min-w-0 gap-3 text-sm"
      action={submit}
      onSubmit={(e) => {
        if (confirm && !window.confirm(confirm)) e.preventDefault();
      }}
    >
      <input type="hidden" name="op" value={action} />
      <input type="hidden" name="id" value={id ?? ""} />
      {children}
      <AdminBtn
        type="submit"
        pending={busy}
        variant={variant ?? (confirm ? "danger" : "primary")}
      >
        {label}
      </AdminBtn>
      {state && <span role="status">{state}</span>}
    </form>
  );
}
