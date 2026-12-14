import { Wordmark } from "@/components/brand/Logo";
import { ExternalLink } from "lucide-react";
import Link from "next/link";
import {
  AudiomackIcon,
  FacebookIcon,
  TikTokIcon,
  WhatsAppIcon,
  YouTubeIcon,
} from "@/components/icons/brands";
import { CookieSettingsButton } from "@/components/public/cookie-consent";
import { NewsletterOptIn } from "@/components/public/newsletter-optin";

const primaryNav = [
  { href: "/rap-rampage", label: "Rap Rampage" },
  { href: "/dance-plus", label: "Dance Plus" },
  { href: "/masterclass", label: "Masterclass" },
  { href: "/watch", label: "Watch" },
  { href: "/vote", label: "Vote" },
  { href: "/news", label: "News" },
  { href: "/events", label: "Events" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
] as const;

const legal = [
  { href: "/privacy", label: "Privacy" },
  { href: "/cookies", label: "Cookies" },
  { href: "/terms", label: "Terms" },
  { href: "/payment-terms", label: "Payment terms" },
  { href: "/vote/rules", label: "Voting rules" },
  { href: "/partners", label: "Partners" },
] as const;

export function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-paper/10 bg-night text-paper">
      <div className="mx-auto max-w-[var(--content-max)] px-4 py-12 md:px-6 md:py-16">
        <div className="mx-auto max-w-xl">
          <NewsletterOptIn />
        </div>

        {/* PL-style two-column nav */}
        <nav
          aria-label="Footer"
          className="mx-auto mt-10 grid max-w-2xl grid-cols-2 border-y border-paper/15 py-6 text-center sm:mt-14 sm:gap-x-8 sm:py-10 sm:text-left"
        >
          <ul className="space-y-1 border-r border-paper/15 sm:space-y-4 sm:pr-8">
            {primaryNav.slice(0, 4).map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="inline-flex min-h-11 items-center text-base font-semibold text-paper hover:underline"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
          <ul className="space-y-1 sm:space-y-4 sm:pl-8">
            {primaryNav.slice(4).map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="inline-flex min-h-11 items-center text-base font-semibold text-paper hover:underline"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-2 sm:mt-10 [&>a]:grid [&>a]:size-11 [&>a]:place-items-center">
          <a
            href="https://www.youtube.com/channel/UCYjsXDtpT_3sbc4yf3Nv-RA"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="YouTube"
            className="text-paper/80 hover:text-paper"
          >
            <YouTubeIcon className="h-5 w-5" />
          </a>
          <a
            href="https://www.facebook.com/rampagesl"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Facebook"
            className="text-paper/80 hover:text-paper"
          >
            <FacebookIcon className="h-5 w-5" />
          </a>
          <a
            href="https://www.tiktok.com/@rap_rampage"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="TikTok"
            className="text-paper/80 transition-colors hover:text-paper"
          >
            <TikTokIcon className="h-5 w-5" />
          </a>
          <a
            href="https://audiomack.com/raprampagearmy"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Audiomack"
            className="text-paper/80 transition-colors hover:text-paper"
          >
            <AudiomackIcon className="h-5 w-5" />
          </a>
          <a
            href="https://wa.me/23279045109"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="WhatsApp"
            className="text-paper/80 transition-colors hover:text-paper"
          >
            <WhatsAppIcon className="h-5 w-5" />
          </a>
        </div>

        <p className="mt-6 text-center text-sm text-muted sm:mt-8">
          Blackhall Road, Freetown, Sierra Leone
          <span aria-hidden className="hidden sm:inline">
            {" "}
            ·{" "}
          </span>
          <a
            href="tel:+23279045109"
            className="flex min-h-11 items-center justify-center whitespace-nowrap hover:text-paper sm:inline-flex"
          >
            +232 79 04 51 09
          </a>
        </p>
        <p className="text-center text-sm text-muted [&>a]:flex [&>a]:min-h-11 [&>a]:items-center [&>a]:justify-center [&>a]:wrap-anywhere sm:[&>a]:inline-flex">
          <a
            href="mailto:info@futureflipmultimedia.com"
            className="hover:text-paper"
          >
            info@futureflipmultimedia.com
          </a>
          <span aria-hidden className="hidden sm:inline">
            {" "}
            ·{" "}
          </span>
          <a
            href="mailto:support@futureflipmultimedia.com"
            className="hover:text-paper"
          >
            support@futureflipmultimedia.com
          </a>
        </p>

        <nav
          aria-label="Legal"
          className="mt-5 grid grid-cols-2 border-t border-paper/15 pt-5 text-sm text-paper/70 sm:mt-8 sm:flex sm:flex-wrap sm:items-center sm:justify-center sm:gap-2 sm:border-0 sm:pt-0 sm:text-xs [&_a]:flex [&_a]:min-h-11 [&_a]:items-center [&_a]:justify-center [&_button]:min-h-11"
        >
          {legal.map((link, index) => (
            <span
              key={link.href}
              className="sm:inline-flex sm:items-center sm:gap-2"
            >
              {index > 0 ? (
                <span aria-hidden className="hidden sm:inline">
                  ·
                </span>
              ) : null}
              <Link
                href={link.href}
                className="hover:text-paper hover:underline"
              >
                {link.label}
              </Link>
            </span>
          ))}
          <span className="col-span-2 inline-flex items-center justify-center gap-2">
            <span aria-hidden className="hidden sm:inline">
              ·
            </span>
            <CookieSettingsButton />
          </span>
        </nav>

        <p className="mt-8 text-center text-xs font-semibold tracking-[0.18em] text-paper/70 uppercase">
          © FutureFlip Multimedia {year}
        </p>
        <p className="mt-1 text-center text-sm text-muted">
          {"Built By: "}
          <a
            href="https://www.upeoafricatechnologies.co.ke/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center gap-1 font-semibold text-paper underline-offset-4 hover:text-upeo-orange focus-visible:text-upeo-orange"
          >
            <span className="underline">Upeo Africa Tech</span>
            <ExternalLink aria-hidden="true" className="size-3.5" />
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </p>
        <p className="mt-2 text-center text-4xl font-bold tracking-tight text-paper md:text-5xl">
          <Wordmark large>FutureFlip</Wordmark>
        </p>
      </div>
    </footer>
  );
}
