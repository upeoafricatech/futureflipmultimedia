"use client";

import { motion, useReducedMotion } from "framer-motion";
import {
  CircleUserRound,
  GraduationCap,
  House,
  SquarePlay,
  Vote,
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import type { SiteViewer } from "./site-header";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { spring } from "@/lib/motion";
import { cn } from "@/lib/utils";

const tabs = [
  { href: "/", label: "Home", Icon: House },
  { href: "/watch", label: "Watch", Icon: SquarePlay },
  { href: "/vote", label: "Vote", Icon: Vote },
  { href: "/masterclass", label: "Learn", Icon: GraduationCap },
  { href: "/dashboard", label: "Me", Icon: CircleUserRound },
] as const;

export function MobileTabBar({ viewer }: { viewer: SiteViewer | null }) {
  const pathname = usePathname();
  const router = useRouter();
  // A restored page can predate sign-in, sign-out or a new profile photo.
  useEffect(() => {
    function restore(event: PageTransitionEvent) {
      if (
        event.persisted &&
        window.matchMedia("(max-width: 63.999rem)").matches
      )
        router.refresh();
    }
    window.addEventListener("pageshow", restore);
    return () => window.removeEventListener("pageshow", restore);
  }, [router]);
  const reduceMotion = useReducedMotion();
  const activeIndex = tabs.findIndex(
    ({ href }) =>
      pathname === href || (href !== "/" && pathname.startsWith(`${href}/`)),
  );
  return (
    <motion.nav
      layoutRoot
      aria-label="App tabs"
      className="pointer-events-none fixed inset-x-0 bottom-0 z-50 px-2.5 pb-[calc(0.5rem+env(safe-area-inset-bottom))] lg:hidden"
    >
      <ul className="pointer-events-auto mx-auto grid max-w-md grid-cols-5 rounded-[1.25rem] border border-paper/15 bg-pl-purple p-1 shadow-xl">
        {tabs.map(({ href, label, Icon }, index) => {
          const active = index === activeIndex;

          return (
            <li key={href} className="min-w-0">
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative isolate flex min-h-14 w-full flex-col items-center justify-center gap-1 rounded-media text-xs transition-colors focus-visible:outline-offset-[-3px]",
                  active
                    ? "font-semibold text-pl-purple"
                    : "font-medium text-muted hover:text-paper",
                )}
              >
                {active ? (
                  <motion.span
                    aria-hidden
                    layoutId={reduceMotion ? undefined : "mobile-tab-selection"}
                    transition={spring.snappy}
                    className="absolute inset-x-1 inset-y-0.5 -z-10 rounded-control bg-paper"
                  />
                ) : null}
                {label === "Me" && viewer ? (
                  <span
                    aria-hidden
                    className="grid size-6 place-items-center overflow-hidden rounded-full bg-paper text-[10px] font-bold text-studio ring-1 ring-mic-gold"
                  >
                    {viewer.photo ? (
                      <Image
                        unoptimized
                        src={viewer.photo}
                        alt=""
                        width={24}
                        height={24}
                        className="size-full object-cover"
                      />
                    ) : (
                      (viewer.name || viewer.email?.split("@")[0] || "Me")
                        .split(/[\s._-]+/)
                        .filter(Boolean)
                        .slice(0, 2)
                        .map((part) => part[0])
                        .join("")
                        .toUpperCase()
                    )}
                  </span>
                ) : (
                  <Icon
                    aria-hidden
                    className="size-5"
                    strokeWidth={active ? 2 : 1.75}
                  />
                )}
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </motion.nav>
  );
}
