"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

export type SideNavLink = {
  href: string;
  label: string;
};

function isCurrent(pathname: string, href: string) {
  if (href === "/admin" || href === "/dashboard") {
    return pathname === href;
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function SideNav({
  links,
  label,
}: {
  links: readonly SideNavLink[];
  label: string;
}) {
  const pathname = usePathname();

  return (
    <nav
      className="mt-6 flex gap-2 overflow-x-auto md:mt-8 md:flex-col md:gap-1 md:overflow-visible"
      aria-label={label}
    >
      {links.map((link) => {
        const current = isCurrent(pathname, link.href);
        return (
          <Link
            key={link.href}
            href={link.href}
            aria-current={current ? "page" : undefined}
            className={cn(
              "flex min-h-11 shrink-0 items-center rounded-[var(--radius-control)] px-3 text-base text-muted hover:bg-studio hover:text-paper",
              current && "bg-studio text-paper",
            )}
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}
