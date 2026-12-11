"use client";

import { useState, useSyncExternalStore } from "react";
import { Button } from "@/components/ui/button";

function subscribe() {
  return () => {};
}

export function CopyPageLink({ url }: { url: string }) {
  const pageUrl = useSyncExternalStore(
    subscribe,
    () => window.location.href,
    () => url,
  );
  const [message, setMessage] = useState<string | null>(null);

  async function copy() {
    try {
      await navigator.clipboard.writeText(pageUrl);
      setMessage("Link copied. Open it in Chrome or Safari.");
    } catch {
      setMessage("Select the link and copy it, then open it in Chrome or Safari.");
    }
  }

  return (
    <div className="mt-4">
      <p className="break-all text-base text-paper">{pageUrl}</p>
      <Button type="button" className="mt-4 w-full" onClick={() => void copy()}>
        Copy link
      </Button>
      {message ? <p className="mt-3 text-base text-muted">{message}</p> : null}
    </div>
  );
}
