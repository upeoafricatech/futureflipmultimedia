"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import {
  Award,
  MicVocal,
  ArrowUpRight,
  Bell,
  CalendarDays,
  CircleHelp,
  CirclePlay,
  Ellipsis,
  GraduationCap,
  House,
  Bookmark,
  LogOut,
  ReceiptText,
  Ticket,
  UserRound,
  Vote,
  X,
} from "lucide-react";
import { Logo, Wordmark } from "@/components/brand/Logo";
import { AudiomackIcon } from "@/components/icons/brands/audiomack";
import { watchLinks } from "@/components/public/watch/content";
import { company } from "@/lib/content";

const scheduleLink = {
  href: "/dashboard/schedule",
  label: "My schedule",
  Icon: CalendarDays,
};
const payments = {
  href: "/dashboard/payments",
  label: "My payments",
  Icon: ReceiptText,
};
const primary = [
  { href: "/dashboard", label: "My home", short: "Home", Icon: House },
  {
    href: "/dashboard/classes",
    label: "Masterclasses",
    short: "Classes",
    Icon: GraduationCap,
  },
  { href: "/dashboard/votes", label: "My votes", short: "Votes", Icon: Vote },
  {
    href: "/dashboard/tickets",
    label: "My tickets",
    short: "Tickets",
    Icon: Ticket,
  },
];
const account = [
  { href: "/dashboard/notifications", label: "Notifications", Icon: Bell },
  { href: "/dashboard/certificates", label: "Certificates", Icon: Award },
  { href: "/dashboard/auditions", label: "Auditions", Icon: MicVocal },

  { href: "/dashboard/profile", label: "My profile", Icon: UserRound },
  { href: "/dashboard/help", label: "Help", Icon: CircleHelp },
];
const media = [
  {
    href: "/dashboard/watch",
    label: "Watch",
    short: "Watch",
    Icon: CirclePlay,
  },
  { href: "/dashboard/library", label: "My library", Icon: Bookmark },
];
const explore = [
  { href: watchLinks.audiomackArmy, label: "Audiomack", Icon: AudiomackIcon },
  { href: "/events", label: "Events", Icon: CalendarDays },
];

type Props = {
  children: React.ReactNode;
  name: string;
  photo?: string | null;
  unread?: number;
  tickets?: number;
  expiry?: number;
};

function Badge({ value }: { value?: number }) {
  if (value === undefined || value === 0) return null;
  return (
    <span className="min-w-5 rounded-full bg-mic-gold px-1 text-center text-xs font-semibold leading-5 text-stage">
      {value > 99 ? "99+" : value}
    </span>
  );
}
function SignOut() {
  return (
    <form action="/auth/sign-out" method="post">
      <button
        type="submit"
        className="flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-control px-4 hover:bg-current/10"
      >
        <LogOut size={18} />
        Sign out
      </button>
    </form>
  );
}
export function MemberShell({
  name,
  photo,
  unread,
  tickets,
  expiry,
  children,
}: Props) {
  const path = usePathname();
  const router = useRouter();
  const more = useRef<HTMLDialogElement>(null);
  const profile = useRef<HTMLDetailsElement>(null);
  const initials =
    name
      .split("@")[0]
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((s) => s[0])
      .join("")
      .toUpperCase() || "M";
  useEffect(() => {
    function close(e: Event) {
      if (profile.current && !profile.current.contains(e.target as Node))
        profile.current.open = false;
    }
    function refresh() {
      if (!document.hidden) router.refresh();
    }
    let timer: number;
    function schedule() {
      const now = Date.now();
      const midnight = 86400000 - (now % 86400000);
      timer = window.setTimeout(
        () => {
          refresh();
          schedule();
        },
        Math.min(midnight, expiry && expiry > now ? expiry - now : midnight) +
          500,
      );
    }
    schedule();
    document.addEventListener("pointerdown", close);
    document.addEventListener("focusin", close);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("focusin", close);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [router, expiry]);
  const count = (href: string) =>
    href === "/dashboard/tickets"
      ? tickets
      : href === "/dashboard/notifications"
        ? unread
        : undefined;
  const row =
    "flex min-h-11 items-center gap-3 rounded-control px-4 py-2.5 font-medium hover:bg-paper/10";
  const nav = (home: string) => (
    <>
      <div className="space-y-1">
        {[
          primary[0],
          scheduleLink,
          ...primary.slice(1),
          payments,
          ...media,
          account[0],
        ].map(({ href, label, Icon }) => (
          <Link
            prefetch={false}
            key={href}
            href={href}
            aria-current={path === href ? "page" : undefined}
            className={
              row +
              " aria-[current]:bg-paper aria-[current]:text-night aria-[current]:hover:bg-paper"
            }
          >
            <Icon size={20} />
            <span className="flex-1">{label}</span>
            <Badge value={count(href)} />
          </Link>
        ))}
      </div>
      <p className="mt-7 mb-2 px-4 text-xs font-semibold tracking-widest text-muted uppercase">
        Explore
      </p>
      {explore.map(({ href, label, Icon }) => (
        <a
          key={href}
          href={href}
          target={href.startsWith("https:") ? "_blank" : undefined}
          rel="noopener noreferrer"
          className={row}
        >
          <Icon className="size-5" />
          {label}
          <ArrowUpRight className="ml-auto size-4 text-muted" />
        </a>
      ))}
      <div className="mt-5 border-t border-paper/15 pt-5">
        {account.slice(1).map(({ href, label, Icon }) => (
          <Link
            prefetch={false}
            key={href}
            href={href}
            aria-current={path === href ? "page" : undefined}
            className={row + " aria-[current]:bg-paper/15"}
          >
            <Icon size={20} />
            {label}
          </Link>
        ))}
      </div>
      <a href={home} className={row + " mt-auto mb-9 text-mic-gold"}>
        Visit FutureFlip
        <ArrowUpRight size={17} />
      </a>
    </>
  );
  return (
    <div className="min-h-dvh bg-surface-2 text-stage [color-scheme:light] lg:pl-60">
      <a href="#main-content" className="skip-content">
        Skip to content
      </a>
      <aside className="member-sidebar fixed inset-y-0 left-0 hidden w-60 flex-col overflow-y-auto bg-linear-to-b from-studio to-stage p-4 text-paper lg:flex">
        <div className="mb-7 px-4 pt-3 [&_a]:text-2xl">
          <Logo href="/dashboard" variant="light" />
        </div>
        <nav aria-label="Member navigation" className="flex flex-1 flex-col">
          {nav(process.env.NEXT_PUBLIC_SITE_URL || company.domain)}
        </nav>
      </aside>
      <header className="sticky top-0 z-30 border-b border-line bg-paper">
        <div className="mx-auto flex h-16 max-w-[var(--content-max)] items-center gap-3 px-4 sm:px-8 lg:h-19">
          <Link
            href="/dashboard"
            className="mr-auto text-xl font-bold tracking-tight lg:hidden"
          >
            <Wordmark>
              Future<span className="text-brand-600">Flip</span>
            </Wordmark>
          </Link>
          <span className="mr-auto hidden text-lg font-semibold lg:block">
            My FutureFlip
          </span>
          <Link
            href="/dashboard/notifications"
            className="relative grid size-11 place-items-center rounded-full hover:bg-surface-3"
            aria-label={
              unread === undefined
                ? "Notifications unavailable"
                : "Notifications, " + unread + " unread"
            }
          >
            <Bell size={22} />
            <span className="absolute -top-0.5 -right-0.5">
              <Badge value={unread} />
            </span>
          </Link>
          <details
            ref={profile}
            className="relative min-w-0"
            onKeyDown={(e) => {
              if (e.key === "Escape") {
                e.currentTarget.open = false;
                e.currentTarget.querySelector("summary")?.focus();
              }
            }}
          >
            <summary
              aria-label="Account menu"
              className="grid size-11 cursor-pointer list-none place-items-center rounded-full hover:bg-surface-3 focus-visible:outline-brand-500 [&::-webkit-details-marker]:hidden"
            >
              <span className="grid size-9 place-items-center rounded-full bg-ink-900 text-sm font-semibold text-paper">
                {photo ? (
                  <Image
                    src={photo}
                    alt=""
                    width={36}
                    height={36}
                    unoptimized
                    className="size-9 rounded-full object-cover"
                  />
                ) : (
                  initials
                )}
              </span>
            </summary>
            <div className="absolute top-full right-0 mt-2 w-60 rounded-media border border-line bg-paper p-2 shadow-lg">
              <p className="truncate border-b border-line px-4 py-3 font-semibold">
                {name}
              </p>
              {account.slice(1).map(({ href, label, Icon }) => (
                <Link
                  prefetch={false}
                  key={href}
                  href={href}
                  className={row + " hover:bg-surface-2"}
                  onClick={() => {
                    if (profile.current) profile.current.open = false;
                  }}
                >
                  <Icon size={18} />
                  {label}
                </Link>
              ))}
              <SignOut />
            </div>
          </details>
        </div>
      </header>
      <main
        id="main-content"
        tabIndex={-1}
        className="mx-auto max-w-[var(--content-max)] px-4 pt-6 pb-[calc(6rem+env(safe-area-inset-bottom))] sm:px-8 lg:py-8"
      >
        {children}
      </main>
      <nav
        aria-label="Member tabs"
        className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-line bg-paper pb-[env(safe-area-inset-bottom)] text-body lg:hidden"
      >
        {[primary[0], media[0], primary[1], primary[2]].map(
          ({ href, short, Icon }) => (
            <Link
              prefetch={false}
              key={href}
              href={href}
              aria-current={path === href ? "page" : undefined}
              className="flex min-h-16 flex-col items-center justify-center gap-1 text-xs font-medium aria-[current]:bg-brand-50 aria-[current]:font-bold aria-[current]:text-brand-600"
            >
              <Icon size={21} />
              {short}
            </Link>
          ),
        )}
        <button
          className="flex flex-col items-center justify-center gap-1 text-xs font-medium aria-[current]:bg-brand-50 aria-[current]:text-brand-600"
          onClick={() => more.current?.showModal()}
          aria-haspopup="dialog"
          aria-current={
            [
              ...account,
              scheduleLink,
              primary[3],
              payments,
              ...media.slice(1),
            ].some((a) => a.href === path)
              ? "page"
              : undefined
          }
        >
          <Ellipsis size={21} />
          More
        </button>
      </nav>
      <dialog
        ref={more}
        aria-label="More options"
        className="fixed inset-x-0 top-auto bottom-0 mx-auto max-h-[90dvh] w-full max-w-lg rounded-t-media bg-studio p-4 pb-[max(1rem,env(safe-area-inset-bottom))] text-paper backdrop:bg-stage/60"
        onClick={(e) => {
          if (
            e.target === e.currentTarget ||
            (e.target as Element).closest("a")
          )
            more.current?.close();
        }}
      >
        <div className="mb-3 flex items-center justify-between pl-4 text-xl font-semibold">
          My FutureFlip
          <button
            onClick={() => more.current?.close()}
            className="grid size-11 place-items-center"
            aria-label="Close menu"
          >
            <X />
          </button>
        </div>
        <nav aria-label="All member pages">{nav("/")}</nav>
        <SignOut />
      </dialog>
    </div>
  );
}
