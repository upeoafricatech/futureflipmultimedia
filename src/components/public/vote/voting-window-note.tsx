"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
export function VotingWindowNote({ next }: { next: string }) {
  const router = useRouter();
  useEffect(() => {
    const delay = Date.parse(next) - Date.now();
    if (delay > 2147483000) return;
    const timer = setTimeout(
      () => router.refresh(),
      Math.max(1000, delay + 500),
    );
    return () => clearTimeout(timer);
  }, [next, router]);
  return null;
}
