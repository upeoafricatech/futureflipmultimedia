import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

const variants = {
  primary:
    "min-h-12 rounded-full bg-mic-gold px-6 text-night hover:bg-[#ffc94a]",
  secondary:
    "min-h-12 rounded-full border border-paper/35 bg-transparent px-6 text-paper hover:border-paper hover:bg-paper/5",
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
    "group inline-flex items-center gap-2.5 text-base font-medium transition-all duration-200",
    variant !== "inline" && "hover:-translate-y-0.5",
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
