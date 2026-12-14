"use client";
import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { RefreshCw } from "lucide-react";

export function RefreshButton({ label }: { label: string }) {
  const [busy, start] = useTransition();
  const router = useRouter();
  return (
    <button
      type="button"
      disabled={busy}
      onClick={() => start(() => router.refresh())}
      className="mt-5 inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-full bg-mic-gold px-6 font-medium text-night"
    >
      <RefreshCw
        aria-hidden
        size={17}
        className={busy ? "motion-safe:animate-spin" : undefined}
      />
      {busy ? "Refreshing…" : label}
    </button>
  );
}
