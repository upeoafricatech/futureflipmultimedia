"use client";

import { useCallback, useEffect, useId, useState } from "react";
import Link from "next/link";
import { Cookie, ShieldCheck, SlidersHorizontal } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  allOptionalChoices,
  COOKIE_SETTINGS_EVENT,
  emptyChoices,
  readCookieConsent,
  writeCookieConsent,
  type CookieChoices,
} from "@/lib/cookie-consent";
import { cn } from "@/lib/utils";

const categories: {
  key: keyof CookieChoices | "necessary";
  title: string;
  body: string;
  locked?: boolean;
}[] = [
  {
    key: "necessary",
    title: "Strictly necessary cookies",
    body: "Essential for secure login, voting, payments and core application functionality.",
    locked: true,
  },
  {
    key: "functional",
    title: "Functional cookies",
    body: "Remember your preferences, display settings and enhanced application features.",
  },
  {
    key: "analytics",
    title: "Analytics and performance",
    body: "Help us understand platform usage and improve performance.",
  },
  {
    key: "personalisation",
    title: "Content personalisation",
    body: "Provide more relevant artist, music and entertainment recommendations.",
  },
  {
    key: "marketing",
    title: "Advertising and marketing",
    body: "Measure campaigns and show relevant promotions for artists, shows, events and programmes.",
  },
];

const choiceButton =
  "inline-flex min-h-12 items-center justify-center rounded-control border px-4 py-2 text-center text-sm font-medium leading-tight transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-paper";
const quickChoiceButton = cn(
  choiceButton,
  "border-paper bg-paper px-2 text-night sm:px-4 hover:border-paper/90 hover:bg-paper/90 sm:whitespace-nowrap",
);
const preferencesButton = cn(
  choiceButton,
  "border-paper/35 bg-pl-purple text-paper hover:border-paper/70 hover:bg-studio",
);
const accentButton = cn(
  choiceButton,
  "border-mic-gold bg-mic-gold text-night hover:bg-mic-gold/90",
);

function Switch({
  checked,
  label,
  onToggle,
}: {
  checked: boolean;
  label: string;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={onToggle}
      className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-pill"
    >
      <span
        aria-hidden
        className={cn(
          "flex h-6 w-11 items-center rounded-pill border p-0.5 transition-colors",
          checked ? "border-mic-gold bg-mic-gold" : "border-paper/45 bg-studio",
        )}
      >
        <span
          className={cn(
            "size-4 rounded-full transition-transform",
            checked ? "translate-x-5 bg-night" : "bg-paper",
          )}
        />
      </span>
    </button>
  );
}

export function CookieSettingsButton() {
  return (
    <button
      type="button"
      className="hover:text-paper hover:underline"
      onClick={() => window.dispatchEvent(new Event(COOKIE_SETTINGS_EVENT))}
    >
      Cookie settings
    </button>
  );
}

export function CookieConsent() {
  const reduceMotion = useReducedMotion();
  const titleId = useId();
  const [open, setOpen] = useState<boolean | null>(null);
  const [panel, setPanel] = useState(false);
  const [choices, setChoices] = useState<CookieChoices>(emptyChoices);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      const needsConsent = !readCookieConsent();
      setOpen((current) => current ?? needsConsent);
    });

    function openSettings() {
      const current = readCookieConsent();
      setChoices(
        current
          ? {
              functional: current.functional,
              analytics: current.analytics,
              personalisation: current.personalisation,
              marketing: current.marketing,
            }
          : emptyChoices(),
      );
      setPanel(true);
      setOpen(true);
    }

    window.addEventListener(COOKIE_SETTINGS_EVENT, openSettings);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener(COOKIE_SETTINGS_EVENT, openSettings);
    };
  }, []);

  const closePreferences = useCallback(() => {
    setPanel(false);
    setOpen(!readCookieConsent());
  }, []);

  useEffect(() => {
    if (!panel) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") closePreferences();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [closePreferences, panel]);

  function save(next: CookieChoices) {
    writeCookieConsent(next);
    setChoices(next);
    setPanel(false);
    setOpen(false);
  }

  if (!open) return null;

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-[calc(5.25rem+env(safe-area-inset-bottom))] z-[60] px-4 lg:bottom-6 lg:px-8">
      <AnimatePresence mode="wait">
        {panel ? (
          <motion.section
            key="preferences"
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            initial={reduceMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduceMotion ? undefined : { opacity: 0, y: 12 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-auto mx-auto flex max-h-[min(40rem,calc(100dvh_-_8rem_-_env(safe-area-inset-bottom)))] w-full max-w-2xl flex-col overflow-hidden rounded-[1.25rem] border border-paper/15 bg-stage shadow-[0_24px_70px_rgba(0,0,0,0.45)] [color-scheme:dark] lg:max-h-[min(40rem,calc(100dvh-8rem))]"
          >
            <div className="px-5 pt-5 md:px-6 md:pt-6">
              <div className="flex items-start gap-3">
                <ShieldCheck className="mt-0.5 size-5 shrink-0 text-paper" aria-hidden />
                <div>
                  <h2 id={titleId} className="text-lg font-medium tracking-tight text-paper">
                    Privacy preferences
                  </h2>
                  <p className="text-sm text-muted">Future Flip Multimedia</p>
                </div>
              </div>
              <p className="mt-4 text-sm leading-6 text-paper/90">
                Choose how we use cookies and similar technologies to enhance your experience.
              </p>
            </div>
            <ul className="mt-4 min-h-0 flex-1 divide-y divide-paper/15 overflow-y-auto border-t border-paper/15">
              {categories.map((category) => {
                const on =
                  category.key === "necessary" ? true : choices[category.key];
                return (
                  <li
                    key={category.key}
                    className="flex items-center justify-between gap-4 px-5 py-3 md:px-6"
                  >
                    <div>
                      <p className="text-sm font-medium text-paper">{category.title}</p>
                      <p className="mt-1 text-sm leading-6 text-muted">{category.body}</p>
                    </div>
                    {category.locked ? (
                      <span className="shrink-0 pt-0.5 text-xs text-muted">Always active</span>
                    ) : (
                      <Switch
                        checked={on}
                        label={category.title}
                        onToggle={() =>
                          setChoices((current) => ({
                            ...current,
                            [category.key]: !current[category.key as keyof CookieChoices],
                          }))
                        }
                      />
                    )}
                  </li>
                );
              })}
            </ul>
            <div className="grid shrink-0 grid-cols-2 gap-3 border-t border-paper/15 p-4 sm:flex sm:justify-end md:p-5">
              <button type="button" className={preferencesButton} onClick={closePreferences}>
                Back
              </button>
              <button type="button" className={accentButton} onClick={() => save(choices)}>
                Save preferences
              </button>
            </div>
          </motion.section>
        ) : (
          <motion.section
            key="banner"
            role="dialog"
            aria-labelledby={titleId}
            initial={reduceMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduceMotion ? undefined : { opacity: 0, y: 12 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-auto mx-auto max-h-[calc(100dvh_-_6rem_-_env(safe-area-inset-bottom))] w-full max-w-xl overflow-y-auto rounded-[1.25rem] border border-paper/15 bg-stage p-5 shadow-[0_24px_70px_rgba(0,0,0,0.45)] md:p-6 lg:max-h-[calc(100dvh-6rem)] lg:max-w-[var(--content-max)] lg:p-8"
          >
            <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center lg:gap-8">
              <div className="lg:max-w-2xl">
                <div className="flex items-center gap-3">
                  <Cookie className="size-5 shrink-0 text-paper" aria-hidden />
                  <h2 id={titleId} className="text-lg font-medium tracking-tight text-paper">
                    Your privacy. Your choice.
                  </h2>
                </div>
                <p className="mt-3 text-sm leading-6 text-muted">
                  We use cookies and similar technologies to keep Future Flip Multimedia secure,
                  improve your experience, personalise content and understand how our platform is
                  used. You&apos;re in control of which optional cookies you allow.
                </p>
                <p className="mt-3 text-sm">
                  <Link
                    href="/cookies"
                    className="text-paper underline decoration-paper/40 underline-offset-4 hover:decoration-mic-gold"
                  >
                    Cookie Policy
                  </Link>
                  <span className="text-muted"> · </span>
                  <Link
                    href="/privacy"
                    className="text-paper underline decoration-paper/40 underline-offset-4 hover:decoration-mic-gold"
                  >
                    Privacy Policy
                  </Link>
                </p>
              </div>
              <div className="grid gap-3 min-[24rem]:grid-cols-2 lg:grid-cols-[repeat(2,minmax(0,1fr))_auto]">
                <button type="button" className={quickChoiceButton} onClick={() => save(emptyChoices())}>
                  Reject non-essential
                </button>
                <button
                  type="button"
                  className={quickChoiceButton}
                  onClick={() => save(allOptionalChoices())}
                >
                  Accept all cookies
                </button>
                <button
                  type="button"
                  className={cn(accentButton, "gap-2 min-[24rem]:col-span-2 lg:col-span-1")}
                  onClick={() => setPanel(true)}
                >
                  <SlidersHorizontal aria-hidden className="size-4 shrink-0" />
                  Customise preferences
                </button>
              </div>
            </div>
          </motion.section>
        )}
      </AnimatePresence>
    </div>
  );
}
