"use client";
import { useSyncExternalStore } from "react";
import { WifiOff } from "lucide-react";
import { useRouter } from "next/navigation";
function subscribe(update: () => void) {
  window.addEventListener("online", update);
  window.addEventListener("offline", update);
  return () => {
    window.removeEventListener("online", update);
    window.removeEventListener("offline", update);
  };
}
export function Network() {
  const online = useSyncExternalStore(
    subscribe,
    () => navigator.onLine,
    () => true,
  );
  const router = useRouter();
  return online ? null : (
    <div
      role="alert"
      className="mb-4 flex flex-wrap items-center gap-3 rounded-control bg-mic-gold/20 px-4 py-2 text-sm font-medium text-night"
    >
      <WifiOff size={18} />
      You’re offline. Reconnect before streaming or saving changes.
      <button
        className="min-h-11 font-semibold underline"
        onClick={() => router.refresh()}
      >
        Retry
      </button>
    </div>
  );
}
