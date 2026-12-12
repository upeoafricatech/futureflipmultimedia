import type { ReactNode } from "react";

/**
 * Shared Rap Rampage shell so Overview / Champions / Army / Studio / Gallery
 * share one continuous stage instead of feeling like separate sites.
 */
export default function RapRampageLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <div className="relative isolate bg-night">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-[36vh] h-[55vh] bg-[radial-gradient(ellipse_at_50%_0%,rgba(55,0,60,0.5),transparent_72%)]"
      />
      <div className="relative">{children}</div>
    </div>
  );
}
