"use client";

import Image from "next/image";
import { Trophy } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useState } from "react";
import { ActionLink } from "@/components/public/rap-rampage/action-link";
import type { SeasonView } from "@/components/public/rap-rampage/season-views";
import { duration, easeOutExpo, spring } from "@/lib/motion";
import { sectionTitleClass } from "@/lib/typography";
import { cn } from "@/lib/utils";

export function SeasonStage({
  seasons,
  rosters,
}: {
  seasons: SeasonView[];
  rosters: React.ReactNode[];
}) {
  const reduceMotion = useReducedMotion();
  const [seasonId, setSeasonId] = useState(
    seasons[rosters.findLastIndex(Boolean)]?.id ?? seasons[0]?.id ?? "",
  );
  const [photoIndex, setPhotoIndex] = useState(0);
  const season = seasons.find((item) => item.id === seasonId) ?? seasons[0];
  const photo = season?.photos[photoIndex] ?? season?.photos[0];

  function openSeason(id: string) {
    setSeasonId(id);
    setPhotoIndex(0);
  }

  if (!season) return null;

  return (
    <div className="mt-8 grid grid-cols-1 items-start gap-5 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-10">
      <div className="min-w-0 lg:sticky lg:top-28">
        <div
          role="tablist"
          aria-label="Seasons"
          className="grid grid-cols-2 gap-1 rounded-control bg-pl-purple p-1 sm:grid-cols-4 lg:grid-cols-1"
        >
          {seasons.map((item) => {
            const active = item.id === season.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => openSeason(item.id)}
                className={cn(
                  "relative z-10 inline-flex min-h-11 items-center justify-center rounded px-2 text-sm font-semibold lg:justify-start lg:px-4",
                  active ? "text-pl-purple" : "text-paper hover:bg-paper/5",
                )}
              >
                {active ? (
                  <motion.span
                    layoutId={reduceMotion ? undefined : "season-tab"}
                    className="absolute inset-0 -z-10 rounded bg-paper"
                    transition={spring.snappy}
                  />
                ) : null}
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={season.id}
          role="tabpanel"
          initial={reduceMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduceMotion ? undefined : { opacity: 0, y: -8 }}
          transition={{
            duration: reduceMotion ? 0 : duration.base,
            ease: easeOutExpo,
          }}
          className="grid grid-cols-1 items-start gap-6 md:grid-cols-[minmax(0,0.82fr)_minmax(0,1.18fr)] md:gap-8"
        >
          <div>
            {photo ? (
              <div className="relative aspect-[3/4] overflow-hidden rounded-[20px] bg-[#1a061f]">
                <Image
                  src={photo.src}
                  alt={photo.alt}
                  fill
                  sizes="(min-width: 768px) 36vw, 100vw"
                  className="object-contain object-center"
                />
              </div>
            ) : (
              <div className="grid aspect-[3/4] place-items-center rounded-[20px] border border-paper/10 bg-[radial-gradient(circle_at_50%_18%,rgba(245,184,46,0.22),transparent_46%),linear-gradient(180deg,#5a1470,#1e0021)]">
                <span className="grid size-14 place-items-center rounded-full border border-mic-gold/35 bg-night/40 text-mic-gold">
                  <Trophy className="size-6" aria-hidden />
                </span>
              </div>
            )}
            {season.photos.length > 1 ? (
              <ul className="mt-3 flex flex-wrap gap-2">
                {season.photos.map((item, index) => (
                  <li key={item.src}>
                    <button
                      type="button"
                      aria-label={`Show photo ${index + 1} of ${season.name}`}
                      aria-pressed={index === photoIndex}
                      onClick={() => setPhotoIndex(index)}
                      className={cn(
                        "relative block h-16 w-12 overflow-hidden rounded-md bg-[#1a061f]",
                        index === photoIndex
                          ? "ring-2 ring-mic-gold"
                          : "opacity-70 hover:opacity-100",
                      )}
                    >
                      <Image
                        src={item.src}
                        alt=""
                        fill
                        sizes="48px"
                        className="object-cover object-center"
                      />
                    </button>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>

          <div className="min-w-0 md:pt-4">
            <p className="text-base font-medium text-mic-gold">
              {season.season}
            </p>
            <h3 className={cn("mt-3", sectionTitleClass)}>
              {season.pending ? "Champion to be announced" : season.name}
            </h3>
            <p className="mt-6 text-lg text-paper">{season.bio}</p>
            {season.pending ? null : (
              <div className="mt-8">
                <p className="text-base text-muted">Songs</p>
                {season.songs.length > 0 ? (
                  <ul className="mt-3 border-b border-paper/10">
                    {season.songs.map((song) => (
                      <li
                        key={song.title}
                        className="border-t border-paper/10 py-3 text-lg text-paper"
                      >
                        {song.title}
                        {song.detail ? (
                          <span className="text-muted"> ({song.detail})</span>
                        ) : null}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-3 text-lg text-paper">
                    {season.songsNote || "Songs to be announced."}
                  </p>
                )}
              </div>
            )}
            {season.links.length > 0 ? (
              <div className="mt-8 flex flex-wrap gap-3">
                {season.links.map((link) => (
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
        </motion.div>
      </AnimatePresence>
      <div className="col-span-full min-w-0 empty:hidden">
        {rosters[seasons.indexOf(season)]}
      </div>
    </div>
  );
}
