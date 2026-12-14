"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
export function RefreshSchedule() {
  const router = useRouter();
  useEffect(() => {
    function update() {
      if (!document.hidden && navigator.onLine) router.refresh();
    }
    const timer = setInterval(update, 60000);
    document.addEventListener("visibilitychange", update);
    window.addEventListener("online", update);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", update);
      window.removeEventListener("online", update);
    };
  }, [router]);
  return null;
}
