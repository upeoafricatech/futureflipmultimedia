import { ArrowUpRight } from "lucide-react";

const mapQuery = "Blackhall+Road,+Freetown,+Sierra+Leone";
const embedSrc = `https://maps.google.com/maps?q=${mapQuery}&z=16&output=embed`;
const mapsHref = `https://maps.google.com/maps?q=${mapQuery}&z=16`;

export function ContactMap() {
  return (
    <figure>
      <div className="relative min-h-[22rem] overflow-hidden rounded-[var(--radius-media)] bg-studio ring-1 ring-paper/10 sm:min-h-[28rem] lg:h-[min(40rem,calc(100vh-15.5rem))] lg:min-h-[24rem]">
        <iframe
          title="Map of Blackhall Road, Freetown, Sierra Leone"
          src={embedSrc}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
          className="absolute inset-0 h-full w-full border-0"
        />
      </div>
      <figcaption className="mt-5 flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
        <div>
          <p className="font-display text-4xl leading-none text-paper md:text-5xl">
            Blackhall Road
          </p>
          <p className="mt-2 text-base text-muted">Freetown, Sierra Leone</p>
        </div>
        <a
          href={mapsHref}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-11 items-center gap-1.5 text-base font-semibold text-paper transition-colors hover:text-mic-gold"
        >
          Open in Google Maps
          <ArrowUpRight aria-hidden className="size-4" />
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      </figcaption>
    </figure>
  );
}
