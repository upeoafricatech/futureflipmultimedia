"use client";

import {
  Children,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";

const motionPreference = "(prefers-reduced-motion: reduce)";
function listenForMotionChange(notify: () => void) {
  const media = window.matchMedia(motionPreference);
  media.addEventListener("change", notify);
  return () => media.removeEventListener("change", notify);
}
export function UpNext({ children }: { children: ReactNode }) {
  const slides = Children.toArray(children);
  const count = slides.length;
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hover, setHover] = useState(false);
  const reduce = useSyncExternalStore(
    listenForMotionChange,
    () => window.matchMedia(motionPreference).matches,
    () => true,
  );
  const start = useRef<{ x: number; y: number } | null>(null);
  const auto = count > 1 && !paused && !hover && !reduce;
  const current = count ? index % count : 0;
  useEffect(() => {
    if (!auto) return;
    const timer = setInterval(() => {
      if (!document.hidden) setIndex((i) => (i + 1) % count);
    }, 7000);
    return () => clearInterval(timer);
  }, [auto, count]);
  if (count < 2) return children;

  function move(step: number) {
    setPaused(true);
    setIndex((i) => (i + step + count) % count);
  }
  const control =
    "grid size-11 cursor-pointer place-items-center rounded-full text-brand-700 hover:bg-brand-50";
  return (
    <section
      aria-label="Up next"
      aria-roledescription="carousel"
      onPointerEnter={(e) => {
        if (e.pointerType === "mouse") setHover(true);
      }}
      onPointerLeave={() => setHover(false)}
      onFocus={(e) => {
        if (
          e.target.matches(":focus-visible") &&
          !e.target.hasAttribute("data-rotation")
        )
          setPaused(true);
      }}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
          e.preventDefault();
          move(e.key === "ArrowLeft" ? -1 : 1);
        }
      }}
    >
      <div
        className="overflow-hidden touch-pan-y touch-pinch-zoom"
        onTouchStart={(e) => {
          const t = e.touches[0];
          start.current =
            e.touches.length === 1 ? { x: t.clientX, y: t.clientY } : null;
        }}
        onTouchCancel={() => {
          start.current = null;
        }}
        onTouchEnd={(e) => {
          if (!start.current) return;
          const t = e.changedTouches[0];
          const dx = t.clientX - start.current.x;
          const dy = t.clientY - start.current.y;
          start.current = null;
          if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy))
            move(dx < 0 ? 1 : -1);
        }}
      >
        <motion.div
          className="flex"
          initial={false}
          animate={{ x: -100 * current + "%" }}
          transition={{ duration: reduce ? 0 : 0.35, ease: "easeOut" }}
        >
          {slides.map((slide, i) => (
            <div
              key={i}
              className="min-w-0 shrink-0 basis-full"
              role="group"
              aria-roledescription="slide"
              aria-label={i + 1 + " of " + count}
              inert={i !== current}
            >
              {slide}
            </div>
          ))}
        </motion.div>
      </div>
      <div className="flex items-center justify-between border-t border-line py-1">
        <button
          className={control}
          aria-label="Previous item"
          onClick={() => move(-1)}
        >
          <ChevronLeft size={19} />
        </button>
        <div className="flex items-center gap-2">
          <span
            className="text-sm font-medium text-body tabular-nums"
            aria-live={auto ? "off" : "polite"}
          >
            {current + 1} / {count}
          </span>
          {!reduce && (
            <button
              data-rotation
              className={control}
              aria-label={paused ? "Resume slides" : "Pause slides"}
              onClick={() => setPaused((v) => !v)}
            >
              {paused ? <Play size={16} /> : <Pause size={16} />}
            </button>
          )}
        </div>
        <button
          className={control}
          aria-label="Next item"
          onClick={() => move(1)}
        >
          <ChevronRight size={19} />
        </button>
      </div>
    </section>
  );
}
