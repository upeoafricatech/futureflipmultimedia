import Link from "next/link";
import { cn } from "@/lib/utils";

type JoinSize = "sm" | "md";

const sizeClass: Record<JoinSize, string> = {
  sm: "min-h-8 px-3 text-xs",
  md: "min-h-11 px-5 text-sm",
};

type JoinShellProps = {
  children: React.ReactNode;
  className?: string;
  size?: JoinSize;
};

function JoinShell({ children, className, size = "sm" }: JoinShellProps) {
  return (
    <span
      className={cn(
        "group relative inline-flex items-center justify-center rounded-[var(--radius-pill)] p-[1.5px]",
        "bg-[image:var(--join-gradient)]",
        className,
      )}
    >
      <span
        className={cn(
          "inline-flex w-full items-center justify-center gap-2 rounded-[var(--radius-pill)] bg-night font-medium text-paper transition-colors group-hover:bg-pl-purple",
          sizeClass[size],
        )}
      >
        {children}
      </span>
    </span>
  );
}

type JoinLinkProps = {
  href?: string;
  children?: React.ReactNode;
  className?: string;
  size?: JoinSize;
};

/**
 * Premier League "Join myPL" pattern: pill with animated multi-colour gradient rim.
 */
export function JoinButton({
  href = "/signup",
  children = "Join FutureFlip",
  className,
  size = "sm",
}: JoinLinkProps) {
  return (
    <Link href={href} className={cn("inline-flex", className)}>
      <JoinShell size={size}>{children}</JoinShell>
    </Link>
  );
}

type JoinSubmitProps = {
  children: React.ReactNode;
  className?: string;
  size?: JoinSize;
  disabled?: boolean;
  pendingLabel?: string;
  pending?: boolean;
};

/** Same Join dimensions and gradient rim, for form submits. */
export function JoinSubmitButton({
  children,
  className,
  size = "md",
  disabled,
  pending,
}: JoinSubmitProps) {
  return (
    <button
      type="submit"
      disabled={disabled || pending}
      className={cn(
        "group inline-flex disabled:cursor-not-allowed disabled:opacity-60",
        className,
      )}
    >
      <JoinShell size={size} className="w-full min-w-[9.5rem]">
        {children}
      </JoinShell>
    </button>
  );
}

/** Same gradient rim as the header Join button, for actions that are not links. */
export function JoinActionButton({
  children,
  className,
  size = "md",
  type = "button",
  onClick,
  disabled = false,
}: {
  children: React.ReactNode;
  className?: string;
  size?: JoinSize;
  type?: "button" | "submit";
  onClick?: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "inline-flex w-full",
        disabled && "cursor-not-allowed opacity-45",
        className,
      )}
    >
      <JoinShell size={size} className="w-full">
        {children}
      </JoinShell>
    </button>
  );
}

/** Outline pill matching header-adjacent secondary actions. */
export function OutlinePillLink({
  href,
  children,
  className,
  size = "md",
  external,
}: {
  href: string;
  children: React.ReactNode;
  className?: string;
  size?: JoinSize;
  external?: boolean;
}) {
  return (
    <a
      href={href}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-[var(--radius-pill)] border border-paper/35 font-medium text-paper transition-colors hover:border-paper/70 hover:bg-paper/5",
        sizeClass[size],
        className,
      )}
      {...(external
        ? { target: "_blank", rel: "noopener noreferrer" }
        : undefined)}
    >
      {children}
    </a>
  );
}
