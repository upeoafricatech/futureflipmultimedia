import { sectionTitleClass } from "@/lib/typography";
import { cn } from "@/lib/utils";
import { ActionLink } from "./action-link";
import type { Champion } from "./content";
import { MediaFigure } from "./media-figure";

export function ChampionFeature({
  champion,
  reverse = false,
  ruled = false,
}: {
  champion: Champion;
  reverse?: boolean;
  ruled?: boolean;
}) {
  return (
    <article
      id={champion.id}
      className={cn(
        "scroll-mt-28 grid items-center gap-8 py-16 md:grid-cols-12 md:gap-x-8 md:py-24",
        ruled && "border-t border-paper/10",
      )}
    >
      <MediaFigure
        {...champion.media}
        className={cn("md:col-span-5", reverse && "md:col-start-8")}
        frameClassName="aspect-[16/10] md:aspect-[4/5]"
        sizes="(min-width: 768px) 42vw, 100vw"
      />
      <div
        className={cn(
          "min-w-0 md:col-span-6",
          reverse ? "md:col-start-1 md:row-start-1" : "md:col-start-7",
        )}
      >
        <p className="text-base font-medium text-mic-gold">{champion.season}</p>
        <h2 className={cn("mt-3", sectionTitleClass)}>{champion.name}</h2>
        <p className="mt-6 text-lg text-paper">{champion.bio}</p>

        <div className="mt-8">
          <p className="text-base text-muted">Songs</p>
          {champion.songs.length > 0 ? (
            <ul className="mt-3 border-b border-paper/10">
              {champion.songs.map((song) => (
                <li
                  key={song.title}
                  className="border-t border-paper/10 py-3 text-lg text-paper"
                >
                  {song.title}
                  {song.detail ? (
                    <span className="text-muted"> · {song.detail}</span>
                  ) : null}
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 text-lg text-paper">{champion.songsNote}</p>
          )}
        </div>

        {champion.links.length > 0 ? (
          <div className="mt-8 flex flex-wrap gap-3">
            {champion.links.map((link) => (
              <ActionLink
                key={link.href}
                href={link.href}
                external
                variant="secondary"
              >
                {link.label}
              </ActionLink>
            ))}
          </div>
        ) : null}
      </div>
    </article>
  );
}
