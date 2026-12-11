import Link from "next/link";
import { cn } from "@/lib/utils";

type JoinButtonProps = {
  href?: string;
  children?: React.ReactNode;
  className?: string;
  size?: "sm" | "md";
};

/**
 * Premier League "Join myPL" pattern: pill with animated multi-colour gradient rim.
 */
export function JoinButton({
  href = "/signup",
  children = "Join FutureFlip",
  className,
  size = "sm",
}: JoinButtonProps) {
  return (
    <Link
      href={href}
      className={cn(
        "group relative inline-flex items-center justify-center rounded-[var(--radius-pill)] p-[1.5px]",
        "bg-[image:var(--join-gradient)]",
        className,
      )}
    >
      <span
        className={cn(
          "inline-flex items-center justify-center rounded-[var(--radius-pill)] bg-night font-medium text-paper transition-colors group-hover:bg-pl-purple",
          size === "sm" && "min-h-8 px-3 text-xs",
          size === "md" && "min-h-11 px-5 text-sm",
        )}
      >
        {children}
      </span>
    </Link>
  );
}
