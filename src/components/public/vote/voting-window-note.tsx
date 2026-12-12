"use client";

import { useEffect, useState } from "react";
import { roundPhase, type RoundPhase } from "@/lib/rap-rampage-round";

function noteFor(phase: RoundPhase) {
  if (phase === "open") {
    return "Voting is open. Results appear after you vote, and you can move your vote while the window is open.";
  }
  if (phase === "closed") {
    return "Voting is closed.";
  }
  return "Voting is not open. The buttons stay closed until the window starts.";
}

export function VotingWindowNote() {
  const [phase, setPhase] = useState<RoundPhase>(() => roundPhase().phase);

  useEffect(() => {
    const tick = () => setPhase(roundPhase().phase);
    tick();
    const timer = window.setInterval(tick, 30_000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <p
      className="mx-auto mt-4 max-w-xl text-center text-base leading-relaxed text-muted"
      aria-live="polite"
    >
      {noteFor(phase)}
    </p>
  );
}
