import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type SectionProps = {
  id?: string;
  labelledBy?: string;
  tone?: "plain" | "studio";
  className?: string;
  children: ReactNode;
};

export function Section({
  id,
  labelledBy,
  tone = "plain",
  className,
  children,
}: SectionProps) {
  return (
    <section
      id={id}
      aria-labelledby={labelledBy}
      className={cn(tone === "studio" && "bg-studio", className)}
    >
      <div className="mx-auto w-full max-w-[var(--content-max)] px-4 py-14 md:px-6 md:py-24 lg:py-28">
        {children}
      </div>
    </section>
  );
}
