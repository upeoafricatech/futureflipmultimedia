import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

const variants = {
  primary:
    "min-h-12 rounded-[var(--radius-control)] bg-mic-gold px-6 text-night hover:bg-[#ffc94a]",
  secondary:
    "min-h-12 rounded-[var(--radius-control)] border border-paper/30 px-6 text-paper hover:border-mic-gold hover:text-mic-gold",
  inline:
    "min-h-11 text-mic-gold underline decoration-mic-gold/40 underline-offset-4 hover:decoration-mic-gold",
} as const;

type ActionLinkProps = {
  href: string;
  children: ReactNode;
  variant?: keyof typeof variants;
  external?: boolean;
  className?: string;
};

export function ActionLink({
  href,
  children,
  variant = "primary",
  external = false,
  className,
}: ActionLinkProps) {
  const classes = cn(
    "inline-flex items-center text-base font-semibold transition-colors",
    variants[variant],
    className,
  );

  if (external || href.startsWith("http") || href.startsWith("tel:")) {
    const opensTab = href.startsWith("http");
    return (
      <a
        href={href}
        className={classes}
        {...(opensTab ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      >
        {children}
        {opensTab ? (
          <span className="sr-only"> (opens in a new tab)</span>
        ) : null}
      </a>
    );
  }

  return (
    <Link href={href} className={classes}>
      {children}
    </Link>
  );
}
