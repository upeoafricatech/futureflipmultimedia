"use client";
import { useEffect, useRef } from "react";
import { Check, AudioLines } from "lucide-react";
import animationData from "./complete.json";
import sound from "./wave.json";
export function Celebration({ wave = false }: { wave?: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const container = ref.current;
    if (!container || matchMedia("(prefers-reduced-motion: reduce)").matches)
      return;
    let disposed = false;
    let remove: (() => void) | undefined;
    const observer = new IntersectionObserver((entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      observer.disconnect();
      void import("lottie-web")
        .then(({ default: player }) => {
          if (disposed) return;
          const anim = player.loadAnimation({
            container,
            renderer: "svg",
            loop: false,
            autoplay: true,
            animationData: structuredClone(wave ? sound : animationData),
          });
          remove = () => anim.destroy();
        })
        .catch(() => {});
    });
    observer.observe(container);
    return () => {
      disposed = true;
      observer.disconnect();
      remove?.();
    };
  }, [wave]);
  return (
    <span aria-hidden className="relative block size-10 shrink-0 text-mic-gold">
      <span className="peer absolute inset-0" ref={ref} />
      {wave ? (
        <AudioLines className="size-full peer-[:not(:empty)]:hidden" />
      ) : (
        <Check className="size-full peer-[:not(:empty)]:hidden" />
      )}
    </span>
  );
}
