import { getPartners } from "@/lib/cms";
import { publicMediaUrl } from "@/lib/constants";
import { safeHttpUrl } from "@/lib/stack";
const fallback = [
  {
    id: "slik",
    name: "Slik TV",
    href: "https://sliktv.com/",
    src: "/icons/brands/partners/slik-tv-logo.png",
  },
  {
    id: "epic",
    name: "Epic Radio 99.3 FM",
    href: "https://myepiconline.com/",
    src: "/icons/brands/partners/epic-radio.png",
  },
  {
    id: "orange",
    name: "Orange Money",
    href: "https://www.orange.sl/",
    src: "/icons/brands/orange-money.svg",
  },
] as const;

export async function PartnerLogos() {
  const rows = await getPartners().catch(() => null);
  const partners =
    rows?.map((row) => ({
      id: row.id,
      name: row.name,
      href: safeHttpUrl(row.url),
      src: publicMediaUrl(row.logo_path),
    })) ?? fallback;
  if (!partners.length) return null;
  return (
    <ul className="mt-12 grid overflow-hidden rounded-[28px] bg-paper/10 md:grid-cols-3">
      {partners.map((partner) => (
        <li
          key={partner.id}
          className="border-t border-night/10 bg-brand-50 first:border-t-0 md:border-t-0 md:border-l md:first:border-l-0"
        >
          <a
            href={partner.href ?? undefined}
            target="_blank"
            rel="noopener noreferrer"
            className="flex h-full min-h-52 flex-col items-center justify-center px-6 py-8 transition-colors hover:bg-white"
          >
            {partner.src && (
              // eslint-disable-next-line @next/next/no-img-element -- partner marks include SVG and uploaded logos
              <img
                src={partner.src}
                alt=""
                className="h-16 w-auto max-w-[11rem] object-contain sm:h-20 sm:max-w-[13rem]"
              />
            )}
            <span className="mt-5 text-center text-base font-medium tracking-tight text-night">
              {partner.name}
              {partner.href && (
                <span className="sr-only"> (opens in a new tab)</span>
              )}
            </span>
          </a>
        </li>
      ))}
    </ul>
  );
}
