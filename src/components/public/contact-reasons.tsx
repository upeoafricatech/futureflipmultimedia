"use client";

import { cn } from "@/lib/utils";
import {
  enquiryReasons,
  type EnquiryTopic,
} from "@/features/content/schema";

export function ContactReasons({
  value,
  onChange,
}: {
  value: EnquiryTopic | null;
  onChange: (topic: EnquiryTopic) => void;
}) {
  return (
    <div
      role="radiogroup"
      aria-label="Reason for contact"
      className="flex flex-col"
    >
      {enquiryReasons.map((reason, index) => {
        const selected = value === reason.id;
        return (
          <button
            key={reason.id}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onChange(reason.id)}
            className={cn(
              "group flex w-full items-start justify-between gap-6 border-b border-paper/15 py-5 text-left transition-colors first:border-t first:border-paper/15",
              selected ? "bg-paper/[0.04]" : "hover:bg-paper/[0.03]",
            )}
          >
            <span className="min-w-0 flex-1 pl-1">
              <span className="flex items-baseline gap-3">
                <span
                  className={cn(
                    "font-mono text-xs tracking-wide",
                    selected ? "text-mic-gold" : "text-muted",
                  )}
                >
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span
                  className={cn(
                    "text-xl font-semibold tracking-tight md:text-2xl",
                    selected ? "text-paper" : "text-paper/80",
                  )}
                >
                  {reason.title}
                </span>
              </span>
              <span className="mt-2 block max-w-md pl-9 text-base text-muted">
                {reason.blurb}
              </span>
            </span>
            <span
              aria-hidden
              className={cn(
                "mt-2 mr-1 size-4 shrink-0 rounded-full border transition-colors",
                selected
                  ? "border-mic-gold bg-mic-gold"
                  : "border-paper/35 bg-transparent group-hover:border-paper/60",
              )}
            />
          </button>
        );
      })}
    </div>
  );
}
