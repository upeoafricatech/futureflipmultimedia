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
          className="mx-auto mt-14 grid max-w-2xl grid-cols-2 gap-x-8 gap-y-4 border-y border-paper/15 py-10 text-center sm:text-left"
        >
          <ul className="space-y-4 border-r border-paper/15 pr-4 sm:pr-8">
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
          <ul className="space-y-4 pl-4 sm:pl-8">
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

        <div className="mt-10 flex flex-wrap items-center justify-center gap-5">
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

        <p className="mt-8 text-center text-sm text-muted">
          Blackhall Road, Freetown, Sierra Leone ·{" "}
          <a href="tel:+23279045109" className="hover:text-paper">
            +232 79 04 51 09
          </a>
        </p>
        <p className="mt-2 text-center text-sm text-muted">
          <a
            href="mailto:info@futureflipmultimedia.com"
            className="hover:text-paper"
          >
            info@futureflipmultimedia.com
          </a>
          {" · "}
          <a
            href="mailto:support@futureflipmultimedia.com"
            className="hover:text-paper"
          >
            support@futureflipmultimedia.com
          </a>
        </p>

        <nav
          aria-label="Legal"
          className="mt-8 flex flex-wrap items-center justify-center gap-x-2 gap-y-2 text-xs text-paper/70"
        >
          {legal.map((link, index) => (
            <span key={link.href} className="inline-flex items-center gap-2">
              {index > 0 ? <span aria-hidden>·</span> : null}
              <Link href={link.href} className="hover:text-paper hover:underline">
                {link.label}
              </Link>
            </span>
          ))}
          <span className="inline-flex items-center gap-2">
            <span aria-hidden>·</span>
            <CookieSettingsButton />
          </span>
        </nav>

        <p className="mt-8 text-center text-xs font-semibold tracking-[0.18em] text-paper/70 uppercase">
          © FutureFlip Multimedia {year}
        </p>
        <p className="mt-6 text-center text-4xl font-bold tracking-tight text-paper md:text-5xl">
          FutureFlip
        </p>
      </div>
    </footer>
  );
}
