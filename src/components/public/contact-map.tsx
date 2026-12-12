const mapQuery = "Blackhall+Road,+Freetown,+Sierra+Leone";
const embedSrc = `https://maps.google.com/maps?q=${mapQuery}&z=16&output=embed`;
const mapsHref = `https://maps.google.com/maps?q=${mapQuery}&z=16`;

export function ContactMap() {
  return (
    <a
      href={mapsHref}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Open Blackhall Road, Freetown on Google Maps"
      className="group relative block min-h-[20rem] overflow-hidden rounded-2xl bg-studio ring-1 ring-paper/10 sm:min-h-[26rem] lg:min-h-[32rem]"
    >
      <iframe
        title="Map of Blackhall Road, Freetown, Sierra Leone"
        src={embedSrc}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        allowFullScreen
        tabIndex={-1}
        className="pointer-events-none absolute inset-0 h-full w-full border-0 transition-transform duration-700 ease-out group-hover:scale-[1.02]"
      />
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}
