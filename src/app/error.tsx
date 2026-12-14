"use client";
import { useTransition } from "react";
import { RefreshCw } from "lucide-react";
import { StageArt } from "@/components/public/stage-art";
import { ActionLink } from "@/components/public/rap-rampage/action-link";
import { pageTitleClass, bodyLeadClass } from "@/lib/typography";

export default function PageError({ retry }: { retry: () => void }) {
  const [pending, start] = useTransition();
  return (
    <main className="mx-auto grid min-h-dvh max-w-3xl content-center justify-items-center px-5 py-14 text-center">
      <div className="w-full max-w-xs">
        <StageArt />
      </div>
      <h1 className={pageTitleClass + " mt-6"}>This page could not load</h1>
      <p role="alert" className={bodyLeadClass + " mt-4 max-w-md"}>
        Check your connection and try again. If the problem continues, please
        contact us.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <button
          disabled={pending}
          type="button"
          className="inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-full bg-mic-gold px-6 font-medium text-night"
          onClick={() => start(() => retry())}
        >
          <RefreshCw
            aria-hidden
            size={18}
            className={pending ? "motion-safe:animate-spin" : undefined}
          />
          {pending ? "Retrying…" : "Try again"}
        </button>
        <ActionLink href="/" variant="secondary">
          Back home
        </ActionLink>
        <ActionLink href="/contact" variant="inline">
          Contact us
        </ActionLink>
      </div>
    </main>
  );
}
