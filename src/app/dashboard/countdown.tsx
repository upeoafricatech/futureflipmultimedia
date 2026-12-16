"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Clock3 } from "lucide-react";

export function Countdown({
  starts,
  prefix = "Starts in",
}: {
  starts: string;
  prefix?: string;
}) {
  const router = useRouter();
  const [label, setLabel] = useState("");
  useEffect(() => {
    function update() {
      const minutes = Math.ceil((Date.parse(starts) - Date.now()) / 60000);
      if (minutes <= 0) {
        setLabel("");
        clearInterval(timer);
        router.refresh();
        return;
      }
      const hours = Math.floor(minutes / 60);
      setLabel(
        hours >= 24
          ? Math.floor(hours / 24) + "d " + (hours % 24) + "h"
          : (hours ? hours + "h " : "") + (minutes % 60) + "m",
      );
    }
    const timer = setInterval(update, 15000);
    update();
    return () => clearInterval(timer);
  }, [starts, router]);
  return label ? (
    <span className="mt-2 flex items-center gap-2 text-sm font-medium text-mic-gold">
      <Clock3 size={16} />
      {prefix} {label}
    </span>
  ) : null;
}
