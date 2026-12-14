"use client";
import { useEffect, useRef } from "react";
import { Check, AudioLines } from "lucide-react";
import animationData from "./complete.json";
import burstData from "./milestone.json";
import sound from "./wave.json";
export function Celebration({
  wave = false,
  burst = false,
}: {
  burst?: boolean;
  wave?: boolean;
}) {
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
            animationData: structuredClone(
              burst ? burstData : wave ? sound : animationData,
            ),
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
  }, [wave, burst]);
  return (
    <span
      aria-hidden
      className={
        "relative block shrink-0 text-mic-gold " +
        (burst ? "h-20 w-44" : "size-10")
      }
    >
      <span className="peer absolute inset-0" ref={ref} />
      {wave ? (
        <AudioLines className="size-full peer-[:not(:empty)]:hidden" />
      ) : (
        <Check className="size-full peer-[:not(:empty)]:hidden" />
      )}
    </span>
  );
}
