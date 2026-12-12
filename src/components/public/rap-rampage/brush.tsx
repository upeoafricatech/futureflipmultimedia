import type { ReactNode } from "react";

export function Brush({ children }: { children: ReactNode }) {
  return (
    <span className="underline decoration-dotted decoration-mic-gold/80 decoration-1 underline-offset-[0.32em]">
      {children}
    </span>
  );
}
