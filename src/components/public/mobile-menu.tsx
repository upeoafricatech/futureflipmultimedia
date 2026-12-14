"use client";

import { Wordmark } from "@/components/brand/Logo";

import { createPortal } from "react-dom";
import {
  useEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import Link from "next/link";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Download, X } from "lucide-react";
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
  { href: "/events", label: "Events" },
  { href: "/about", label: "About" },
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

type InstallMode = "manual" | "ios" | "installed";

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

  return ios ? "ios" : "manual";
}

function useInstallMode() {
  const promptRef = useRef<BeforeInstallPromptEvent | null>(null);
  const baseline = useSyncExternalStore(
    subscribeNever,
    readInstallBaseline,
    () => "manual" as InstallMode,
  );
  const [installed, setInstalled] = useState(false);

  useEffect(() => {
    function onPrompt(event: Event) {
      event.preventDefault();
      promptRef.current = event as BeforeInstallPromptEvent;
    }

    function onInstalled() {
      promptRef.current = null;
      setInstalled(true);
    }

    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  async function install() {
    const prompt = promptRef.current;
    if (!prompt) return "unavailable";

    promptRef.current = null;
    try {
      await prompt.prompt();
      const { outcome } = await prompt.userChoice;
      if (outcome === "accepted") setInstalled(true);
      return outcome;
    } catch {
      return "unavailable";
    }
  }

  return { mode: installed ? "installed" : baseline, install } as const;
}

function MenuPanel({
  pathname,
  onClose,
  installMode,
}: {
  pathname: string;
  onClose: () => void;
  installMode: ReturnType<typeof useInstallMode>;
}) {
  const reduceMotion = useReducedMotion();
  const panelRef = useRef<HTMLDivElement>(null);
  const guideId = useId();
  const [showInstallGuide, setShowInstallGuide] = useState(false);
  const [installing, setInstalling] = useState(false);
  const { mode, install } = installMode;

  async function handleInstall() {
    if (installing) return;
    setInstalling(true);
    const outcome = await install();
    setInstalling(false);
    if (outcome === "accepted") onClose();
    if (outcome === "unavailable") setShowInstallGuide((shown) => !shown);
  }

  useEffect(() => {
    if (showInstallGuide) {
      document.getElementById(guideId)?.scrollIntoView({ block: "nearest" });
    }
  }, [guideId, showInstallGuide]);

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
      <div className="relative hidden shrink-0 overflow-hidden lg:block lg:w-[42%]">
        <Image
          src="/images/heroes/nav-atmosphere.jpg"
          alt=""
          fill
          sizes="42vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-night via-night/55 to-night/20 lg:bg-gradient-to-r lg:from-transparent lg:via-night/35 lg:to-night" />
        <p className="absolute bottom-4 left-5 font-display text-3xl leading-none text-paper sm:left-8 lg:bottom-10 lg:left-10 lg:text-5xl">
          <Wordmark large>FutureFlip</Wordmark>
        </p>
      </div>

      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain scroll-pt-16 px-5 pb-[max(1rem,env(safe-area-inset-bottom))] [color-scheme:dark] sm:px-8 lg:scroll-pt-0 lg:px-12 lg:py-8 lg:[color-scheme:normal]">
        <div className="sticky top-0 z-10 -mx-5 flex shrink-0 items-center justify-between gap-4 border-b border-paper/10 bg-night px-5 pt-[max(0.5rem,env(safe-area-inset-top))] pb-2 sm:-mx-8 sm:px-8 lg:static lg:mx-0 lg:border-0 lg:bg-transparent lg:p-0">
          <p
            aria-hidden
            className="text-xl font-semibold tracking-tight lg:hidden"
          >
            <Wordmark>FutureFlip</Wordmark>
          </p>
          <h2
            id="site-menu-title"
            className="sr-only lg:not-sr-only lg:font-display lg:text-2xl lg:text-paper"
          >
            Menu
          </h2>
          <button
            type="button"
            data-menu-close
            onClick={onClose}
            aria-label="Close menu"
            className="inline-flex size-11 shrink-0 items-center justify-center rounded-pill bg-paper text-pl-purple transition-colors hover:bg-paper/90 lg:bg-transparent lg:text-paper lg:hover:bg-transparent"
          >
            <X className="size-5 lg:size-6" aria-hidden />
          </button>
        </div>

        <nav className="mt-4 lg:mt-6" aria-label="Menu">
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
                      "flex min-h-12 items-center gap-4 border-b border-paper/10 py-2 lg:items-baseline",
                      active
                        ? "text-mic-gold"
                        : "text-paper hover:text-mic-gold",
                    )}
                  >
                    <span
                      aria-hidden
                      className="hidden w-8 shrink-0 font-sans text-sm text-muted lg:block"
                    >
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="font-display text-2xl leading-tight lg:text-4xl lg:leading-none">
                      {link.label}
                    </span>
                  </Link>
                </motion.li>
              );
            })}
            {mode !== "installed" ? (
              <motion.li className="py-2" {...reveal(links.length)}>
                <button
                  type="button"
                  onClick={handleInstall}
                  aria-disabled={installing || undefined}
                  aria-expanded={showInstallGuide}
                  aria-controls={guideId}
                  className="flex min-h-12 w-full items-center gap-4 rounded-control text-left text-paper hover:text-mic-gold lg:items-baseline"
                >
                  <span
                    aria-hidden
                    className="hidden w-8 shrink-0 font-sans text-sm text-muted lg:block"
                  >
                    {String(links.length + 1).padStart(2, "0")}
                  </span>
                  <span className="inline-flex items-center gap-2 font-display text-2xl leading-tight lg:text-4xl lg:leading-none">
                    Install app
                    <Download
                      aria-hidden
                      className="size-4 shrink-0 text-mic-gold"
                    />
                  </span>
                </button>
                <p
                  id={guideId}
                  hidden={!showInstallGuide}
                  className="max-w-md rounded-control border border-paper/15 bg-studio p-3 text-base leading-relaxed text-paper lg:ml-12"
                >
                  {mode === "ios"
                    ? "In Safari, tap Share, then Add to Home Screen. Turn on Open as Web App if it appears, then tap Add."
                    : "Open your browser menu and choose Install app or Add to Home screen. If you’re inside another app, open this page in Chrome first."}
                </p>
              </motion.li>
            ) : null}
          </ul>
        </nav>

        <div className="mt-2 border-t border-paper/15 pt-3 lg:mt-4 lg:pt-5">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 sm:gap-x-5 lg:pl-12">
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
  const installMode = useInstallMode();

  if (!isClient) {
    return null;
  }

  return createPortal(
    <AnimatePresence>
      {open ? (
        <MenuPanel
          key="site-menu"
          pathname={pathname}
          onClose={onClose}
          installMode={installMode}
        />
      ) : null}
    </AnimatePresence>,
    document.body,
  );
}
