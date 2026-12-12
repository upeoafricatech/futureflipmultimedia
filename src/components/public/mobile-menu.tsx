"use client";

import { createPortal } from "react-dom";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { X } from "lucide-react";
import {
  AudiomackIcon,
  FacebookIcon,
  TikTokIcon,
  WhatsAppIcon,
  YouTubeIcon,
} from "@/components/icons/brands";
import { cn } from "@/lib/utils";

function subscribeNever() {
  return () => {};
}

function useIsClient() {
  return useSyncExternalStore(
    subscribeNever,
    () => true,
    () => false,
  );
}

const links = [
  { href: "/rap-rampage", label: "Rap Rampage" },
  { href: "/dance-plus", label: "Dance Plus" },
  { href: "/news", label: "News" },
  { href: "/about", label: "About" },
  { href: "/about/mamud-jalloh", label: "Mamud Jalloh" },
  { href: "/partners", label: "Partner with us" },
  { href: "/contact", label: "Contact" },
] as const;

const socials = [
  {
    href: "https://www.youtube.com/channel/UCYjsXDtpT_3sbc4yf3Nv-RA",
    label: "YouTube",
    Icon: YouTubeIcon,
  },
  {
    href: "https://www.facebook.com/rampagesl",
    label: "Facebook",
    Icon: FacebookIcon,
  },
  {
    href: "https://www.tiktok.com/@rap_rampage",
    label: "TikTok",
    Icon: TikTokIcon,
  },
  {
    href: "https://audiomack.com/raprampagearmy",
    label: "Audiomack",
    Icon: AudiomackIcon,
  },
  {
    href: "https://wa.me/23279045109",
    label: "WhatsApp",
    Icon: WhatsAppIcon,
  },
] as const;

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

type InstallMode = "pending" | "ready" | "ios" | "installed";

type MobileMenuProps = {
  open: boolean;
  pathname: string;
  onClose: () => void;
};

function isActive(pathname: string, href: string) {
  if (href === "/about") {
    return pathname === "/about";
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

function readInstallBaseline(): InstallMode {
  const nav = navigator as Navigator & { standalone?: boolean };
  const installed =
    window.matchMedia("(display-mode: standalone)").matches ||
    nav.standalone === true;

  if (installed) {
    return "installed";
  }

  const ios =
    /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

  return ios ? "ios" : "pending";
}

function useInstallMode() {
  const promptRef = useRef<BeforeInstallPromptEvent | null>(null);
  const baseline = useSyncExternalStore(
    subscribeNever,
    readInstallBaseline,
    () => "pending" as InstallMode,
  );
  const [override, setOverride] = useState<InstallMode | null>(null);

  useEffect(() => {
    function onPrompt(event: Event) {
      event.preventDefault();
      promptRef.current = event as BeforeInstallPromptEvent;
      setOverride("ready");
    }

    window.addEventListener("beforeinstallprompt", onPrompt);
    return () => window.removeEventListener("beforeinstallprompt", onPrompt);
  }, []);

  async function install() {
    const prompt = promptRef.current;
    if (!prompt) {
      return;
    }
    await prompt.prompt();
    const choice = await prompt.userChoice;
    promptRef.current = null;
    if (choice.outcome === "accepted") {
      setOverride("installed");
    }
  }

  return { mode: override ?? baseline, install };
}

function MenuPanel({
  pathname,
  onClose,
}: {
  pathname: string;
  onClose: () => void;
}) {
  const reduceMotion = useReducedMotion();
  const panelRef = useRef<HTMLDivElement>(null);
  const { mode, install } = useInstallMode();

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    panelRef.current
      ?.querySelector<HTMLElement>("[data-menu-close]")
      ?.focus({ preventScroll: true });

    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== "Tab" || !panelRef.current) {
        return;
      }
      const nodes = panelRef.current.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
      );
      if (nodes.length === 0) {
        return;
      }
      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKey);
      previous?.focus({ preventScroll: true });
    };
  }, [onClose]);

  const reveal = (index: number) =>
    reduceMotion
      ? {}
      : {
          initial: { opacity: 0, y: 14 },
          animate: { opacity: 1, y: 0 },
          transition: {
            duration: 0.38,
            delay: 0.05 + index * 0.035,
            ease: [0.22, 1, 0.36, 1] as const,
          },
        };

  return (
    <motion.div
      ref={panelRef}
      id="site-menu"
      role="dialog"
      aria-modal="true"
      aria-labelledby="site-menu-title"
      className="fixed inset-0 z-[80] flex flex-col bg-night text-paper lg:flex-row"
      initial={reduceMotion ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={reduceMotion ? undefined : { opacity: 0 }}
      transition={{ duration: 0.22 }}
    >
      <div className="relative h-36 shrink-0 overflow-hidden sm:h-44 lg:h-auto lg:w-[42%]">
        <Image
          src="/images/heroes/nav-atmosphere.jpg"
          alt=""
          fill
          sizes="(min-width: 1024px) 42vw, 100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-night via-night/55 to-night/20 lg:bg-gradient-to-r lg:from-transparent lg:via-night/35 lg:to-night" />
        <p className="absolute bottom-4 left-5 font-display text-3xl leading-none text-paper sm:left-8 lg:bottom-10 lg:left-10 lg:text-5xl">
          FutureFlip
        </p>
      </div>

      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto px-5 py-4 sm:px-8 lg:px-12 lg:py-8">
        <div className="flex items-center justify-between gap-4">
          <h2 id="site-menu-title" className="font-display text-2xl text-paper">
            Menu
          </h2>
          <button
            type="button"
            data-menu-close
            onClick={onClose}
            aria-label="Close menu"
            className="inline-flex min-h-11 min-w-11 items-center justify-center text-paper"
          >
            <X className="h-6 w-6" aria-hidden />
          </button>
        </div>

        <nav className="mt-6" aria-label="Menu">
          <ul>
            {links.map((link, index) => {
              const active = isActive(pathname, link.href);
              return (
                <motion.li key={link.href} {...reveal(index)}>
                  <Link
                    href={link.href}
                    aria-current={active ? "page" : undefined}
                    onClick={onClose}
                    className={cn(
                      "flex min-h-12 items-baseline gap-4 border-b border-paper/10 py-2",
                      active ? "text-mic-gold" : "text-paper hover:text-mic-gold",
                    )}
                  >
                    <span className="w-8 shrink-0 font-sans text-sm text-muted">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="font-display text-[2rem] leading-none sm:text-4xl">
                      {link.label}
                    </span>
                  </Link>
                </motion.li>
              );
            })}
            <motion.li {...reveal(links.length)}>
              <div className="py-2">
                {mode === "ready" ? (
                  <button
                    type="button"
                    onClick={() => {
                      void install();
                    }}
                    className="flex min-h-12 w-full items-baseline gap-4 text-left text-paper hover:text-mic-gold"
                  >
                    <span className="w-8 shrink-0 font-sans text-sm text-muted">
                      08
                    </span>
                    <span className="font-display text-[2rem] leading-none sm:text-4xl">
                      Install app
                    </span>
                  </button>
                ) : (
                  <div className="flex min-h-12 items-baseline gap-4">
                    <span className="w-8 shrink-0 font-sans text-sm text-muted">
                      08
                    </span>
                    <span className="font-display text-[2rem] leading-none text-paper sm:text-4xl">
                      Install app
                    </span>
                  </div>
                )}
              </div>
            </motion.li>
          </ul>
        </nav>

        <div className="mt-4 border-t border-paper/15 pt-5">
          <div className="flex items-center gap-5 pl-12">
            {socials.map(({ href, label, Icon }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={label}
                className="inline-flex min-h-11 min-w-11 items-center justify-center text-paper/80 transition-colors hover:text-paper"
              >
                <Icon
                  className={
                    label === "Audiomack" ? "h-6 w-auto max-w-none" : "h-6 w-6"
                  }
                />
              </a>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export function MobileMenu({ open, pathname, onClose }: MobileMenuProps) {
  const isClient = useIsClient();

  if (!isClient) {
    return null;
  }

  return createPortal(
    <AnimatePresence>
      {open ? (
        <MenuPanel key="site-menu" pathname={pathname} onClose={onClose} />
      ) : null}
    </AnimatePresence>,
    document.body,
  );
}
