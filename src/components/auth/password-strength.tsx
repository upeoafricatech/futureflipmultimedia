"use client";

import { checkPassword } from "@/lib/password";
import { cn } from "@/lib/utils";

export function PasswordStrength({ password }: { password: string }) {
  if (!password) {
    return null;
  }

  const result = checkPassword(password);
  const width =
    result.strength === "weak"
      ? "25%"
      : result.strength === "fair"
        ? "50%"
        : result.strength === "good"
          ? "75%"
          : "100%";

  const barClass =
    result.strength === "weak"
      ? "bg-on-air"
      : result.strength === "fair"
        ? "bg-[#E8A317]"
        : result.strength === "good"
          ? "bg-mic-gold"
          : "bg-[#3DDC97]";

  return (
    <div className="space-y-2" aria-live="polite">
      <div className="h-1.5 overflow-hidden rounded-full bg-night/80">
        <div
          className={cn("h-full transition-all duration-300", barClass)}
          style={{ width }}
        />
      </div>
      <p className="text-sm text-muted">
        Strength: <span className="text-paper">{result.label}</span>
      </p>
      <ul className="grid gap-1 text-sm text-muted sm:grid-cols-2">
        <Rule ok={result.checks.length}>At least 10 characters</Rule>
        <Rule ok={result.checks.upper}>One uppercase letter</Rule>
        <Rule ok={result.checks.lower}>One lowercase letter</Rule>
        <Rule ok={result.checks.number}>One number</Rule>
        <Rule ok={result.checks.symbol}>One symbol</Rule>
      </ul>
    </div>
  );
}

function Rule({ ok, children }: { ok: boolean; children: string }) {
  return (
    <li className={cn(ok ? "text-mic-gold" : "text-muted")}>
      {ok ? "✓" : "·"} {children}
    </li>
  );
}
