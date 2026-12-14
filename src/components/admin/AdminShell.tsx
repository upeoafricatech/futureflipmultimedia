"use client";

import Link from "next/link";
import { createClient } from "@/lib/console-supabase/client";
import { usePathname, useRouter } from "next/navigation";
import {
  useId,
  useCallback,
  useEffect,
  useState,
  useSyncExternalStore,
} from "react";
import {
  Bell,
  LogOut,
  Menu,
  ChevronDown,
  ChevronsLeft,
  Search,
  X,
} from "lucide-react";
import { Logo, LogoMark } from "@/components/brand/Logo";
import { cn } from "@/lib/utils";
import type { Profile } from "@/lib/cms";
import type { DeskBadges } from "@/lib/desk";
import { LinkPending } from "@/components/admin/pending";
import { Shortcuts } from "@/components/admin/Shortcuts";
import { AccountMenu } from "@/components/admin/shell/AccountMenu";
import { CommandPalette } from "@/components/admin/shell/CommandPalette";
import { Notifications } from "@/components/admin/shell/Notifications";
import {
  MEMBER_GROUPS,
  NAV_GROUPS,
  isActive,
  pageTitle,
} from "@/components/admin/shell/nav";
import type { PopoverId } from "@/components/admin/shell/usePopover";

const NAV_KEY = "futureflip-admin-nav";
const NAV_EVENT = "futureflip-admin-nav";

function subscribeNav(onChange: () => void) {
  window.addEventListener(NAV_EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(NAV_EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

function readNav() {
  return window.localStorage.getItem(NAV_KEY) === "1";
}

export function AdminShell({
  nextExpiry,
  ticketCount = 0,
  eventCount = 0,
  profile,
  badges,
  children,
}: (
  { profile: Profile; badges: DeskBadges } | { profile?: never; badges?: never }
) & {
  children: React.ReactNode;
  eventCount?: number;
  ticketCount?: number;
  nextExpiry?: number;
}) {
  const router = useRouter();
  const staff = !!profile;
  useEffect(() => {
    // Refresh only when a new enquiry changes the count, or a member returns.
    let stopped = false,
      pending = false;
    const check = async () => {
      if (document.hidden || pending) return;
      if (!staff) {
        router.refresh();
        return;
      }
      pending = true;
      try {
        const { count, error } = await createClient()
          .from("leads")
          .select("id", { count: "exact", head: true })
          .eq("status", "new");
        if (!stopped && !error && count !== badges?.inbox) router.refresh();
      } finally {
        pending = false;
      }
    };
    const interval = staff ? window.setInterval(check, 30000) : undefined;
    document.addEventListener("visibilitychange", check);
    return () => {
      stopped = true;
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", check);
    };
  }, [staff, badges?.inbox, router]);
  useEffect(() => {
    if (staff) return;
    // Freetown runs on GMT year round.
    let timer: number;
    function nextDay() {
      const now = Date.now();
      const midnight = 86400000 - (now % 86400000);
      timer = window.setTimeout(
        () => {
          if (!document.hidden) router.refresh();
          nextDay();
        },
        (nextExpiry && nextExpiry > now
          ? Math.min(midnight, nextExpiry - now)
          : midnight) + 500,
      );
    }
    nextDay();
    return () => window.clearTimeout(timer);
  }, [staff, router, nextExpiry]);
  const owner = profile?.role === "owner";
  const groups = profile
    ? NAV_GROUPS.map((group) => ({
        ...group,
        items: group.items.filter((item) => owner || !item.ownerOnly),
      }))
    : MEMBER_GROUPS;
  const home = profile ? "/console" : "/dashboard";
  const pathname = usePathname();
  const collapsed = useSyncExternalStore(subscribeNav, readNav, () => false);
  const [popover, setPopover] = useState<PopoverId | null>(null);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [mobileNav, setMobileNav] = useState(false);
  const closePopover = useCallback(() => setPopover(null), []);
  const togglePopover = (id: PopoverId) =>
    setPopover((v) => (v === id ? null : id));

  useEffect(() => {
    if (!profile) return;
    function onKey(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPopover(null);
        setMobileNav(false);
        setCmdOpen((v) => !v);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [profile]);

  useEffect(() => {
    if (!mobileNav) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setMobileNav(false);
    }
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [mobileNav]);

  function toggleNav() {
    window.localStorage.setItem(NAV_KEY, collapsed ? "0" : "1");
    window.dispatchEvent(new Event(NAV_EVENT));
  }

  function openPalette() {
    setPopover(null);
    setCmdOpen(true);
  }

  return (
    <div className="ff-desk flex min-h-dvh bg-surface-2 text-ink-900">
      <aside
        className={cn(
          "desk-chrome sticky top-0 hidden h-dvh shrink-0 flex-col bg-ink-950 text-white transition-[width] duration-200 md:flex",
          collapsed ? "w-16" : "w-[252px] lg:w-[268px]",
        )}
      >
        <div
          className={cn(
            "flex h-14 shrink-0 items-center border-b border-white/10",
            collapsed ? "justify-center px-2" : "px-4",
          )}
        >
          {collapsed ? (
            <Link href={home} aria-label="Overview" className="inline-flex">
              <LogoMark size={28} />
            </Link>
          ) : (
            <Logo variant="light" href={home} />
          )}
        </div>
        <ConsoleNav
          groups={groups}
          pathname={pathname}
          badges={badges}
          ticketCount={ticketCount}
          collapsed={collapsed}
        />
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="desk-chrome sticky top-0 z-20 flex h-14 min-w-0 items-center gap-1.5 border-b border-line bg-white px-3 lg:px-6">
          <button
            type="button"
            onClick={() => setMobileNav(true)}
            aria-label="Open menu"
            className="inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-[5px] text-ink-900 hover:bg-surface-3 md:hidden"
          >
            <Menu className="size-5" />
          </button>
          <button
            type="button"
            onClick={toggleNav}
            aria-expanded={!collapsed}
            aria-label={collapsed ? "Expand menu" : "Collapse menu"}
            className="hidden size-10 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-line bg-surface-2 text-ink-900 hover:bg-surface-3 md:inline-flex"
          >
            <ChevronsLeft
              aria-hidden
              className={cn(
                "size-5 motion-safe:transition-transform",
                collapsed && "rotate-180",
              )}
            />
          </button>
          <p className="min-w-0 truncate pl-1 font-display text-[15px] font-semibold text-ink-900">
            {profile
              ? pageTitle(pathname)
              : groups
                  .flatMap((group) => group.items)
                  .find((item) => item.href === pathname)?.label}
          </p>
          {profile ? (
            <>
              <button
                type="button"
                onClick={openPalette}
                className="ml-auto hidden h-9 w-full max-w-xs cursor-pointer items-center gap-2 rounded-[5px] border border-line px-3 text-left text-[13px] text-muted transition-colors hover:border-brand-300 sm:inline-flex"
              >
                <Search className="h-3.5 w-3.5" aria-hidden />
                Search
                <kbd className="ml-auto rounded-[4px] border border-line px-1.5 py-0.5 text-[10px] text-muted">
                  Ctrl K
                </kbd>
              </button>
              <button
                type="button"
                onClick={openPalette}
                aria-label="Search"
                className="ml-auto inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-[5px] hover:bg-surface-3 sm:hidden"
              >
                <Search className="h-4 w-4" />
              </button>
              <Shortcuts
                profile={profile}
                open={popover === "shortcuts"}
                onToggle={() => togglePopover("shortcuts")}
                onClose={closePopover}
              />
              <Notifications
                unreadHint={badges.notices}
                open={popover === "notices"}
                onToggle={() => togglePopover("notices")}
                onClose={closePopover}
              />
              <AccountMenu
                profile={profile}
                open={popover === "account"}
                onToggle={() => togglePopover("account")}
                onClose={closePopover}
              />
            </>
          ) : (
            <div className="ml-auto flex items-center gap-1">
              <Link
                href="/dashboard/notifications"
                className="relative p-3"
                aria-label={"Notifications, " + eventCount + " unread events"}
              >
                <Bell size={18} />
                {eventCount > 0 && (
                  <span className="absolute right-0 top-0 min-w-5 rounded-full bg-brand-600 px-1 text-center text-xs font-semibold leading-5 text-white">
                    {eventCount}
                  </span>
                )}
              </Link>
              <form action="/auth/sign-out" method="post">
                <button
                  className="flex items-center gap-2 p-3 text-sm"
                  type="submit"
                >
                  <LogOut size={16} />
                  Sign out
                </button>
              </form>
            </div>
          )}
        </header>
        <div className="min-w-0 flex-1 overflow-x-clip px-4 py-6 lg:px-8 lg:py-8">
          {children}
        </div>
      </div>
      {mobileNav ? (
        <div className="fixed inset-0 z-40 md:hidden">
          <button
            type="button"
            aria-label="Close menu"
            className="absolute inset-0 bg-ink-950/50"
            onClick={() => setMobileNav(false)}
          />
          <aside className="relative flex h-full w-[min(18.5rem,calc(100vw-3rem))] flex-col bg-ink-950 text-white">
            <div className="flex h-14 shrink-0 items-center justify-between border-b border-white/10 px-4">
              <Logo
                variant="light"
                href={home}
                onClick={() => setMobileNav(false)}
              />
              <button
                type="button"
                onClick={() => setMobileNav(false)}
                aria-label="Close menu"
                className="inline-flex size-11 cursor-pointer items-center justify-center rounded-[5px] text-white hover:bg-white/10"
              >
                <X className="size-5" />
              </button>
            </div>
            <ConsoleNav
              groups={groups}
              pathname={pathname}
              badges={badges}
              ticketCount={ticketCount}
              collapsed={false}
              onNavigate={() => setMobileNav(false)}
            />
          </aside>
        </div>
      ) : null}
      {cmdOpen ? <CommandPalette owner={owner} onClose={() => setCmdOpen(false)} /> : null}
    </div>
  );
}

function ConsoleNav({
  groups,
  ticketCount,
  pathname,
  badges,
  collapsed,
  onNavigate,
}: {
  pathname: string;
  groups: typeof NAV_GROUPS;
  ticketCount: number;
  badges?: DeskBadges;
  collapsed: boolean;
  onNavigate?: () => void;
}) {
  const countFor = (item: (typeof groups)[number]["items"][number]) =>
    item.badge === "tickets"
      ? ticketCount
      : item.badge && badges
        ? badges[item.badge]
        : 0;
  return (
    <nav
      className="desk-nav min-h-0 flex-1 overflow-y-auto overscroll-contain pt-3 pb-[max(1rem,env(safe-area-inset-bottom))]"
      aria-label={badges ? "Console" : "My account"}
    >
      {groups.map((group) => (
        <NavGroup
          key={
            group.label +
            group.items.some((item) => isActive(pathname, item.href))
          }
          label={group.label}
          simple={collapsed || group.items.length === 1}
          initial={
            groups === MEMBER_GROUPS ||
            group.items.some((item) => isActive(pathname, item.href)) ||
            (group.label === "Programmes" && pathname === "/console")
          }
          count={group.items.reduce((n, item) => n + countFor(item), 0)}
        >
          {group.items.map((item) => {
            const Icon = item.icon;
            const active = isActive(pathname, item.href);
            const count = countFor(item);
            return (
              <Link
                key={item.href}
                href={item.href}
                title={collapsed ? item.label : undefined}
                aria-label={
                  collapsed
                    ? item.label + (count ? " (" + count + ")" : "")
                    : undefined
                }
                aria-current={active ? "page" : undefined}
                onClick={onNavigate}
                className={cn(
                  "relative mx-2.5 mb-0.5 flex min-h-11 items-center gap-3 rounded-lg px-3 py-2 text-[15px] font-medium transition-colors duration-150",
                  collapsed && "justify-center px-0",
                  onNavigate && "min-h-11",
                  active
                    ? "bg-mic-gold text-night"
                    : "text-white/80 hover:bg-white/10 hover:text-white",
                )}
              >
                <span className="flex size-5 shrink-0 items-center justify-center">
                  <LinkPending
                    icon={
                      <Icon strokeWidth={1.8} className="size-5" aria-hidden />
                    }
                  />
                </span>
                {collapsed ? (
                  count > 0 ? (
                    <span
                      className="absolute -right-1 -top-1 min-w-4 rounded-full bg-paper px-1 text-center text-[11px] font-bold text-night"
                      aria-hidden
                    >
                      {count > 99 ? "99+" : count}
                    </span>
                  ) : null
                ) : (
                  <>
                    <span className="flex-1">{item.label}</span>
                    {count > 0 ? (
                      <span
                        className={cn(
                          "min-w-6 rounded-[5px] px-1.5 text-center text-xs leading-6 font-bold tabular-nums",
                          active
                            ? "bg-night text-paper"
                            : "bg-mic-gold text-night",
                        )}
                      >
                        {count}
                      </span>
                    ) : null}
                  </>
                )}
              </Link>
            );
          })}
        </NavGroup>
      ))}
    </nav>
  );
}

function NavGroup({
  label,
  initial,
  simple,
  children,
  count,
}: {
  label: string;
  initial: boolean;
  simple: boolean;
  children: React.ReactNode;
  count: number;
}) {
  const [open, setOpen] = useState(initial);
  const id = useId();
  return (
    <div className="mx-0 border-b border-white/10 py-1 first:pt-0 last:border-0">
      {!simple && (
        <button
          type="button"
          aria-expanded={open}
          aria-controls={id}
          onClick={() => setOpen(!open)}
          className={cn(
            "flex min-h-11 w-full items-center gap-2 px-5 text-left font-medium hover:text-white",
            open
              ? "text-xs tracking-[.12em] text-white/65 uppercase"
              : "text-[15px] text-white/90",
          )}
        >
          <span className="flex-1">{label}</span>
          {!open && count > 0 && (
            <span className="text-sm text-mic-gold">{count}</span>
          )}
          <ChevronDown
            aria-hidden
            className={cn(
              "size-4 motion-safe:transition-transform",
              open && "rotate-180",
            )}
          />
        </button>
      )}
      <div id={id} hidden={!simple && !open}>
        {children}
      </div>
    </div>
  );
}
