"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const tabs = [
  { href: "/", label: "Home", icon: "home" },
  { href: "/watch", label: "Watch", icon: "watch" },
  { href: "/vote", label: "Vote", icon: "vote" },
  { href: "/masterclass", label: "Learn", icon: "learn" },
  { href: "/dashboard", label: "Me", icon: "me" },
] as const;

type TabIconName = (typeof tabs)[number]["icon"];

function TabIcon({ name }: { name: TabIconName }) {
  const common = {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.75,
    "aria-hidden": true as const,
    className: "h-[22px] w-[22px]",
  };

  if (name === "home") {
    return (
      <svg {...common}>
        <path d="M4 11.2 12 4l8 7.2" />
        <path d="M7 10.4V20h10V10.4" />
      </svg>
    );
  }

  if (name === "watch") {
    return (
      <svg {...common}>
        <rect x="3" y="5" width="18" height="14" />
        <path d="M11 9.2v5.6l4.6-2.8L11 9.2Z" fill="currentColor" stroke="none" />
      </svg>
    );
  }

  if (name === "vote") {
    return (
      <svg {...common}>
        <rect x="4" y="7" width="16" height="13" />
        <path d="M8 7V4.5h8V7" />
        <path d="M8.5 13.2 11 15.6 15.8 10.5" />
      </svg>
    );
  }

  if (name === "learn") {
    return (
      <svg {...common}>
        <rect x="4" y="3" width="16" height="18" />
        <path d="M8 8h8M8 12h8M8 16h5" />
      </svg>
    );
  }

  return (
    <svg {...common}>
      <rect x="8.5" y="3.5" width="7" height="7" />
      <path d="M5 20.5v-2.2A4.8 4.8 0 0 1 12 13a4.8 4.8 0 0 1 7 5.3v2.2" />
    </svg>
  );
}

export function MobileTabBar() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="App tabs"
      className="fixed inset-x-0 bottom-0 z-50 border-t border-paper/10 bg-night/95 backdrop-blur-xl lg:hidden"
    >
      <ul className="mx-auto grid max-w-[var(--content-max)] grid-cols-5 pb-[env(safe-area-inset-bottom)]">
        {tabs.map((tab) => {
          const active =
            tab.href === "/"
              ? pathname === "/"
              : pathname === tab.href || pathname.startsWith(`${tab.href}/`);
          const vote = tab.href === "/vote";

          return (
            <li key={tab.href}>
              <Link
                href={tab.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative flex min-h-14 w-full flex-col items-center justify-center gap-0.5 text-sm font-medium",
                  active ? "text-paper" : vote ? "text-paper/90" : "text-muted",
                )}
              >
                <span
                  className={cn(
                    "absolute inset-x-3 top-0 h-0.5",
                    active ? "bg-paper" : "bg-transparent",
                  )}
                  aria-hidden
                />
                <span>
                  <TabIcon name={tab.icon} />
                </span>
                {tab.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
