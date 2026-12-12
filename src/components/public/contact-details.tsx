import { Mail, MapPin } from "lucide-react";
import { WhatsAppIcon } from "@/components/icons/brands";
import { cn } from "@/lib/utils";

export const phoneDisplay = "+232 79 04 51 09";
export const phoneHref = "tel:+23279045109";
export const whatsappHref = "https://wa.me/23279045109";
export const supportEmail = "support@futureflipmultimedia.com";
export const infoEmail = "info@futureflipmultimedia.com";
export const supportMailto = `mailto:${supportEmail}`;
export const infoMailto = `mailto:${infoEmail}`;
export const addressLines = ["Blackhall Road", "Freetown, Sierra Leone"] as const;

const labelClass = "text-sm font-semibold text-muted";
const valueClass = "text-base tracking-tight text-paper md:text-lg";

export function ContactDetails() {
  return (
    <div
      aria-label="Contact details"
      className="grid gap-8 border-t border-paper/15 pt-10 sm:grid-cols-3 sm:gap-0"
    >
      <div className="sm:border-r sm:border-paper/15 sm:pr-8 lg:pr-10">
        <p className={labelClass}>Call / WhatsApp</p>
        <div className="mt-3 flex items-center gap-3">
          <a
            href={phoneHref}
            className="text-lg font-semibold tracking-tight text-paper transition-colors hover:text-mic-gold md:text-xl"
          >
            {phoneDisplay}
          </a>
          <span aria-hidden className="text-paper/35">
            |
          </span>
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="WhatsApp FutureFlip"
            className="inline-flex size-9 shrink-0 items-center justify-center text-paper transition-colors hover:text-[#25D366]"
          >
            <WhatsAppIcon className="size-5" />
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </div>
      </div>

      <div className="sm:border-r sm:border-paper/15 sm:px-8 lg:px-10">
        <p className={labelClass}>Email</p>
        <ul className="mt-3 space-y-3">
          <li>
            <a
              href={supportMailto}
              className={cn(
                valueClass,
                "inline-flex items-center gap-2.5 hover:text-mic-gold",
              )}
            >
              <Mail aria-hidden className="size-4 shrink-0 text-muted" />
              {supportEmail}
            </a>
          </li>
          <li>
            <a
              href={infoMailto}
              className={cn(
                valueClass,
                "inline-flex items-center gap-2.5 hover:text-mic-gold",
              )}
            >
              <Mail aria-hidden className="size-4 shrink-0 text-muted" />
              {infoEmail}
            </a>
          </li>
        </ul>
      </div>

      <div className="sm:pl-8 lg:pl-10">
        <p className={labelClass}>Address</p>
        <div className="mt-3 flex items-start gap-2.5">
          <MapPin aria-hidden className="mt-1 size-4 shrink-0 text-muted" />
          <p className={valueClass}>
            {addressLines[0]}
            <br />
            <span className="text-muted">{addressLines[1]}</span>
          </p>
        </div>
      </div>
    </div>
  );
}
