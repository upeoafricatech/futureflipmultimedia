"use client";
import { Wordmark } from "@/components/brand/Logo";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Menu, Search } from "lucide-react";
import { MobileMenu } from "@/components/public/mobile-menu";
import { JoinButton } from "@/components/ui/join-button";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";

function useClosedOnNavigate(pathname: string) {
  const [open, setOpen] = useState(false);
  const [pathForOpen, setPathForOpen] = useState(pathname);

  if (pathForOpen !== pathname) {
    setPathForOpen(pathname);
    if (open) {
      setOpen(false);
    }
  }

  return [open, setOpen] as const;
}

const utility = [
  { href: "/news", label: "News" },
  { href: "/about", label: "About" },
  { href: "/partners", label: "Partners" },
  { href: "/contact", label: "Contact" },
] as const;

const primary = [
  { href: "/rap-rampage", label: "Rap Rampage" },
  { href: "/dance-plus", label: "Dance Plus" },
  { href: "/masterclass", label: "Masterclass" },
  { href: "/watch", label: "Watch" },
  { href: "/vote", label: "Vote" },
  { href: "/events", label: "Events" },
] as const;

export type SiteViewer = {
  name?: string | null;
  photo?: string | null;
  email: string | null;
};

type SiteHeaderProps = {
  liveHref?: string | null;
  viewer?: SiteViewer | null;
  className?: string;
};

function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

function initials(email: string | null) {
  if (!email) return "FF";
  const local = email.split("@")[0] ?? "";
  const parts = local.split(/[._-]+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0] ?? ""}${parts[1][0] ?? ""}`.toUpperCase();
  }
  return (local.slice(0, 2) || "FF").toUpperCase();
}

function AccountMenu({ viewer }: { viewer: SiteViewer }) {
  const router = useRouter();
  const pathname = usePathname();
  const reduceMotion = useReducedMotion();
  const rootRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useClosedOnNavigate(pathname);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    if (!open) return;
    function onPointer(event: MouseEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    }
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, setOpen]);

  async function signOut() {
    setPending(true);
    try {
      const supabase = createClient();
      await supabase.auth.signOut({ scope: "local" });
      setOpen(false);
      router.refresh();
    } catch {
      setOpen(false);
    } finally {
      setPending(false);
    }
  }

  return (
    <div ref={rootRef} className="relative hidden lg:block">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={
          viewer.email ? `Account menu for ${viewer.email}` : "Account menu"
        }
        onClick={() => setOpen((value) => !value)}
        className="inline-flex size-10 items-center justify-center overflow-hidden rounded-full border border-paper/25 bg-pl-purple text-xs font-semibold text-paper"
      >
        {viewer.photo ? (
          <Image
            unoptimized
            src={viewer.photo}
            alt=""
            width={40}
            height={40}
            className="size-full object-cover"
          />
        ) : (
          initials(viewer.email)
        )}
      </button>
      <AnimatePresence>
        {open ? (
          <motion.div
            role="menu"
            initial={reduceMotion ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduceMotion ? undefined : { opacity: 0, y: 4 }}
            transition={{ duration: 0.18 }}
            className="absolute right-0 top-[calc(100%+8px)] z-30 w-56 rounded-[var(--radius-media)] border border-paper/15 bg-studio p-2"
          >
            <p className="truncate px-3 py-2 text-sm text-muted">
              {viewer.email ?? "Signed in"}
            </p>
            <Link
              href="/dashboard"
              role="menuitem"
              onClick={() => setOpen(false)}
              className="flex min-h-11 items-center rounded-[var(--radius-control)] px-3 text-sm text-paper hover:bg-paper/10"
            >
              Dashboard
            </Link>
            <button
              type="button"
              role="menuitem"
              disabled={pending}
              onClick={() => {
                void signOut();
              }}
              className="flex min-h-11 w-full items-center rounded-[var(--radius-control)] px-3 text-left text-sm text-paper hover:bg-paper/10 disabled:opacity-50"
            >
              {pending ? "Signing out" : "Sign out"}
            </button>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

export function SiteHeader({
  liveHref = null,
  viewer = null,
  className,
}: SiteHeaderProps) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useClosedOnNavigate(pathname);
  const closeMenu = useCallback(() => setMenuOpen(false), [setMenuOpen]);

  return (
    <header className={cn("sticky top-0 z-40 bg-night", className)}>
      {/* Utility strip (PL top bar) */}
      <div className="hidden border-b border-paper/10 bg-stage lg:block">
        <div className="mx-auto flex h-9 max-w-[var(--content-max)] items-center justify-between gap-4 px-6 text-xs text-paper/80">
          <nav className="flex items-center gap-5" aria-label="Secondary">
            {[...utility, { href: "/events", label: "Events" }].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "transition-colors hover:text-paper",
                  item.href === "/events" && "xl:hidden",
                )}
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <p className="text-paper/60">FutureFlip Multimedia · Freetown</p>
        </div>
      </div>

      {/* Main nav (PL main bar) */}
      <div className="border-b border-paper/10 bg-night">
        <div className="mx-auto flex h-14 max-w-[var(--content-max)] items-center gap-3 px-4 lg:h-16 lg:px-6">
          <button
            type="button"
            className="inline-flex min-h-11 min-w-11 items-center justify-center text-paper lg:hidden"
            aria-expanded={menuOpen}
            aria-controls="site-menu"
            onClick={() => setMenuOpen(true)}
          >
            <Menu className="h-6 w-6" aria-hidden />
            <span className="sr-only">Open menu</span>
          </button>

          <button
            type="button"
            className="hidden min-h-11 min-w-11 items-center justify-center text-paper lg:inline-flex"
            aria-expanded={menuOpen}
            aria-controls="site-menu"
            onClick={() => setMenuOpen(true)}
          >
            <Menu className="h-6 w-6" aria-hidden />
            <span className="sr-only">Open menu</span>
          </button>

          <Link
            href="/"
            className="inline-flex min-h-11 items-center gap-2 text-paper"
          >
            <span className="text-lg font-bold tracking-tight lg:text-xl">
              <Wordmark>FutureFlip</Wordmark>
            </span>
          </Link>

          {liveHref ? (
            <Link
              href={liveHref}
              className="inline-flex min-h-8 items-center gap-2 rounded-full bg-on-air px-3 text-xs font-semibold text-white"
            >
              <span className="relative flex h-1.5 w-1.5" aria-hidden>
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-white opacity-70 motion-reduce:animate-none" />
                <span className="relative h-1.5 w-1.5 rounded-full bg-white" />
              </span>
              Live
            </Link>
          ) : null}

          <nav
            className="ml-4 hidden min-w-0 flex-1 items-center justify-center gap-1 xl:flex"
            aria-label="Primary"
          >
            {primary.map((item) => {
              const active = isActive(pathname, item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "inline-flex min-h-11 items-center whitespace-nowrap px-3 text-sm font-medium text-paper/80 transition-colors hover:text-paper",
                    active && "text-paper",
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="ml-auto flex items-center gap-2 sm:gap-3">
            {viewer && (
              <Link
                href="/search"
                aria-label="Search FutureFlip"
                className="inline-flex size-11 items-center justify-center text-paper lg:hidden"
              >
                <Search className="size-5" aria-hidden />
              </Link>
            )}
            <Link
              href="/watch"
              className={cn(
                "hidden min-h-11 min-w-11 items-center justify-center text-paper",
                viewer ? "lg:inline-flex" : "sm:inline-flex",
              )}
              aria-label="Search and watch"
            >
              <Search className="h-5 w-5" aria-hidden />
            </Link>

            {viewer ? (
              <AccountMenu viewer={viewer} />
            ) : (
              <>
                <JoinButton className="min-h-11 items-center">
                  <span>
                    Join<span className="max-[360px]:sr-only"> FutureFlip</span>
                  </span>
                </JoinButton>
                <Link
                  href="/login"
                  className="inline-flex min-h-11 items-center px-1 text-xs font-medium whitespace-nowrap text-paper hover:underline sm:text-sm"
                >
                  Sign in
                </Link>
              </>
            )}
          </div>
        </div>
      </div>

      <MobileMenu open={menuOpen} pathname={pathname} onClose={closeMenu} />
    </header>
  );
}
