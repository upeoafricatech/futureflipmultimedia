import { Phone } from "lucide-react";
import { WhatsAppIcon } from "@/components/icons/brands";

export const phoneDisplay = "+232 79 04 51 09";
export const phoneHref = "tel:+23279045109";
export const whatsappHref = "https://wa.me/23279045109";

const callClass =
  "inline-flex min-h-12 items-center gap-2.5 rounded-[var(--radius-control)] bg-mic-gold px-5 text-base font-semibold text-night transition-colors hover:bg-[#ffc94a]";

const whatsappClass =
  "inline-flex min-h-12 items-center gap-2.5 rounded-[var(--radius-control)] border border-paper/30 px-5 text-base font-semibold text-paper transition-colors hover:border-mic-gold hover:text-mic-gold";

export function ContactDetails() {
  return (
    <div>
      <a
        href={phoneHref}
        className="inline-flex font-display text-5xl leading-none tracking-tight text-paper transition-colors hover:text-mic-gold sm:text-6xl"
      >
        {phoneDisplay}
      </a>
      <div className="mt-6 flex flex-wrap gap-3">
        <a href={phoneHref} className={callClass}>
          <Phone aria-hidden className="size-5" />
          Call
          <span className="sr-only"> {phoneDisplay}</span>
        </a>
        <a
          href={whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          className={whatsappClass}
        >
          <WhatsAppIcon className="size-5 shrink-0" />
          WhatsApp
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      </div>
      <p className="mt-8 text-base text-muted">Email is to be announced.</p>
    </div>
  );
}
