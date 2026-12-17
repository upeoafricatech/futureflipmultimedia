"use client";

import { Eye, EyeOff } from "lucide-react";
import { useEffect, useState, useTransition } from "react";
import { AdminBtn, inputClass } from "@/components/admin/ui";
import type { Mode } from "@/lib/monime";
import { revealMonime, saveMonime } from "./monime-actions";

const empty = { space: "", token: "", secret: "" };
type Key = keyof typeof empty;
const labels = {
  space: "Space ID",
  token: "Access token",
  secret: "Webhook signing secret",
};

export function MonimeForm({
  mode,
  available,
  enabled,
  source,
}: {
  mode: Mode;
  available: boolean;
  enabled: boolean;
  source: "empty" | "billing" | "environment" | "unreadable";
}) {
  const [values, setValues] = useState(empty);
  const [visible, setVisible] = useState<{ key: Key; saved?: string } | null>(
    null,
  );
  const [message, setMessage] = useState("");
  const [pending, start] = useTransition();
  const saved = source === "billing";
  const masked = saved || source === "environment";
  useEffect(() => {
    if (!visible) return;
    const hide = () => setVisible(null);
    const timer = setTimeout(hide, 15000);
    window.addEventListener("blur", hide);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("blur", hide);
    };
  }, [visible]);

  function toggle(key: Key) {
    if (visible?.key === key) {
      setVisible(null);
      return;
    }
    if (values[key]) {
      setVisible({ key });
      return;
    }
    setVisible(null);
    start(async () => {
      const value = await revealMonime({ mode, key }).catch(() => null);
      if (value && !document.hidden) setVisible({ key, saved: value });
      else
        setMessage("Could not display the saved value. Refresh and try again.");
    });
  }
  return (
    <form
      className="space-y-4"
      autoComplete="off"
      onSubmit={(event) => {
        event.preventDefault();
        const checked = new FormData(event.currentTarget).has("enabled");
        setVisible(null);
        setMessage("");
        start(async () => {
          const error = await saveMonime({
            ...values,
            mode,
            enabled: checked,
          }).catch(() => "Could not confirm the save. Please try again.");
          if (!error) setValues(empty);
          setMessage(error || "Settings saved");
        });
      }}
    >
      {saved && (
        <p className="text-xs text-body">
          Saved in Billing · Leave fields blank to keep their values
        </p>
      )}
      {source === "environment" && (
        <p className="text-xs text-body">
          Configured on the server. Enter all three values to override them in
          Billing.
        </p>
      )}
      {source === "unreadable" && (
        <p role="alert" className="text-sm">
          Saved credentials cannot be read. Check the server encryption key or
          replace all three values.
        </p>
      )}
      <fieldset className="space-y-4" disabled={!available || pending}>
        {(Object.keys(labels) as Key[]).map((key) => {
          const shown = visible?.key === key;
          const revealed = shown ? visible.saved : undefined;
          const hint =
            key === "space"
              ? "spc-…"
              : key === "token"
                ? mode === "sandbox"
                  ? "mon_test_…"
                  : "mon_…"
                : "Signing secret";
          return (
            <div key={key}>
              <label
                className="mb-1 block text-xs font-semibold text-body"
                htmlFor={"monime-" + key}
              >
                {labels[key]}
              </label>
              <div className="relative">
                <input
                  id={"monime-" + key}
                  autoComplete="new-password"
                  spellCheck={false}
                  autoCapitalize="none"
                  type={shown ? "text" : "password"}
                  className={inputClass + " pr-12"}
                  value={revealed ?? values[key]}
                  readOnly={!!revealed}
                  placeholder={masked ? "••••••••••••" : hint}
                  onChange={(e) => {
                    setMessage("");
                    setValues({ ...values, [key]: e.target.value });
                  }}
                />
                <button
                  type="button"
                  className="absolute inset-y-0 right-0 grid w-11 place-items-center text-brand-700 disabled:opacity-30"
                  aria-label={(shown ? "Hide " : "Show ") + labels[key]}
                  disabled={!values[key] && !saved}
                  onClick={() => toggle(key)}
                >
                  {shown ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>
          );
        })}
        <label className="flex items-center gap-3 text-sm font-semibold">
          <input
            type="checkbox"
            name="enabled"
            defaultChecked={enabled}
            onChange={() => setMessage("")}
          />
          Enable {mode} checkout
        </label>
      </fieldset>
      <AdminBtn type="submit" disabled={!available || pending}>
        Save {mode} settings
      </AdminBtn>
      <p role="status" className="text-sm">
        {message}
      </p>
    </form>
  );
}
