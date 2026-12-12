"use client";

import { useReducedMotion } from "framer-motion";
import { useEffect, useRef } from "react";

const GAP = 20;
const PLUM = { r: 78, g: 36, b: 108 };
const BLUE = { r: 92, g: 132, b: 176 };

/**
 * A patch of discs on the hero. Size and colour travel together on a
 * diagonal, staying close to the night background.
 */
export function HeroDotWave() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reduce = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let frame = 0;
    let alive = true;

    const paint = (time: number) => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      if (width < 2 || height < 2) return;

      const bufferWidth = Math.round(width * dpr);
      const bufferHeight = Math.round(height * dpr);
      if (canvas.width !== bufferWidth || canvas.height !== bufferHeight) {
        canvas.width = bufferWidth;
        canvas.height = bufferHeight;
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      const travel = reduce ? 1.1 : time / 1000;
      const cols = Math.ceil(width / GAP) + 1;
      const rows = Math.ceil(height / GAP) + 1;

      for (let row = 0; row < rows; row += 1) {
        for (let col = 0; col < cols; col += 1) {
          const phase = col * 0.58 + row * 0.46 - travel * 1.25;
          const wave = Math.sin(phase);
          const amount = (wave + 1) / 2;
          const sway = wave * 2.4;

          const x = col * GAP + GAP / 2 + sway * 0.8;
          const y = row * GAP + GAP / 2 + sway * 0.62;
          const radius = 3.1 + amount * 2.3;

          const red = PLUM.r + (BLUE.r - PLUM.r) * amount;
          const green = PLUM.g + (BLUE.g - PLUM.g) * amount;
          const blue = PLUM.b + (BLUE.b - PLUM.b) * amount;
          const alpha = 0.22 + amount * 0.28;

          ctx.beginPath();
          ctx.fillStyle = `rgba(${red}, ${green}, ${blue}, ${alpha})`;
          ctx.arc(x, y, radius, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    };

    const loop = (time: number) => {
      if (!alive) return;
      paint(time);
      if (!reduce) frame = window.requestAnimationFrame(loop);
    };

    frame = window.requestAnimationFrame(loop);

    const onResize = () => paint(reduce ? 1100 : performance.now());
    window.addEventListener("resize", onResize);

    return () => {
      alive = false;
      window.cancelAnimationFrame(frame);
      window.removeEventListener("resize", onResize);
    };
  }, [reduce]);

  return (
    <div
      aria-hidden
      className="pointer-events-none absolute top-0 left-0 h-[62%] w-[min(34rem,78%)] md:inset-y-0 md:h-auto md:w-[min(40rem,56%)]"
      style={{
        WebkitMaskImage:
          "linear-gradient(180deg, transparent 0%, #000 12%, #000 78%, transparent 100%), linear-gradient(90deg, #000 18%, #000 58%, transparent 100%)",
        maskImage:
          "linear-gradient(180deg, transparent 0%, #000 12%, #000 78%, transparent 100%), linear-gradient(90deg, #000 18%, #000 58%, transparent 100%)",
        WebkitMaskComposite: "source-in",
        maskComposite: "intersect",
      }}
    >
      <canvas ref={canvasRef} className="h-full w-full" />
    </div>
  );
}
