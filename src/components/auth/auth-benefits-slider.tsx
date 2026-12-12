"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

export type AuthBenefitSlide = {
  id: string;
  title: string;
  description: string;
  imageSrc: string;
  imageAlt: string;
  imagePosition?: string;
  badge: string;
};

const DEFAULT_SLIDES: AuthBenefitSlide[] = [
  {
    id: "masterclass",
    title: "Masterclass seats for members",
    description:
      "Register for The Skills Advantage Masterclass when seats open, from your account.",
    imageSrc: "/images/rap-rampage/studio-desk.jpg",
    imageAlt:
      "Rap Rampage studio desk with monitors, a MIDI keyboard and production software",
    imagePosition: "object-[center_38%]",
    badge: "Learn",
  },
  {
    id: "rap-rampage",
    title: "Rap Rampage, up close",
    description:
      "Follow the cypher, catch streams, and stay ready for the next voting round.",
    imageSrc: "/images/rap-rampage/cypher-presenters.jpg",
    imageAlt:
      "Rap Rampage presenters Ibrahim Bobson Dumbuya and Nyamakoro Marrah with the mics",
    imagePosition: "object-[center_42%]",
    badge: "Watch",
  },
  {
    id: "voting",
    title: "Vote and keep your history",
    description:
      "When a round opens, cast one vote and revisit what you backed as a member.",
    imageSrc: "/images/rap-rampage/cypher-03.jpg",
    imageAlt: "Rap Rampage cypher crowd holding up their votes",
    imagePosition: "object-center",
    badge: "Vote",
  },
  {
    id: "member-area",
    title: "Your member area",
    description:
      "Open your dashboard for voting history, class status, and show updates.",
    imageSrc: "/images/rap-rampage/korvayah-1.jpg",
    imageAlt: "Korvayah on the mic at Rap Rampage",
    imagePosition: "object-[center_28%]",
    badge: "Open",
  },
];

export function AuthBenefitsSlider({
  slides = DEFAULT_SLIDES,
}: {
  slides?: AuthBenefitSlide[];
}) {
  const reduceMotion = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const slide = slides[index] ?? slides[0];

  useEffect(() => {
    if (reduceMotion || paused || slides.length < 2) return;
    const id = window.setInterval(() => {
      setIndex((current) => (current + 1) % slides.length);
    }, 5200);
    return () => window.clearInterval(id);
  }, [paused, reduceMotion, slides.length]);

  if (!slide) return null;

  return (
    <aside
      className="flex h-full min-h-[28rem] flex-col rounded-2xl bg-pl-purple px-6 py-10 md:min-h-full md:px-8 md:py-12"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      aria-roledescription="carousel"
      aria-label="What members can do"
    >
      <div className="relative flex flex-1 flex-col items-center justify-center text-center">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={slide.id}
            className="flex w-full max-w-md flex-col items-center"
            initial={reduceMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduceMotion ? undefined : { opacity: 0, y: -8 }}
            transition={{ duration: 0.35, ease: "easeOut" }}
          >
            <h2 className="text-balance text-2xl font-medium tracking-tight text-paper md:text-[1.75rem] md:leading-snug">
              {slide.title}
            </h2>

            <div className="relative mt-8 aspect-[16/10] w-full overflow-hidden rounded-2xl ring-1 ring-paper/10">
              <Image
                src={slide.imageSrc}
                alt={slide.imageAlt}
                fill
                className={cn("object-cover", slide.imagePosition)}
                sizes="(min-width: 1024px) 520px, 90vw"
                priority={index === 0}
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-night/55 via-transparent to-transparent" />
              <span className="absolute right-3 top-3 inline-flex h-8 items-center rounded-full bg-paper px-3 text-xs font-semibold text-pl-purple">
                {slide.badge}
              </span>
            </div>

            <p className="mt-6 max-w-sm text-base leading-relaxed text-paper/90">
              {slide.description}
            </p>
          </motion.div>
        </AnimatePresence>
      </div>

      <div
        className="mt-8 flex items-center justify-center gap-2"
        role="tablist"
        aria-label="Benefit slides"
      >
        {slides.map((item, slideIndex) => {
          const active = slideIndex === index;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              aria-label={`Show slide ${slideIndex + 1}: ${item.title}`}
              className={cn(
                "h-2.5 w-2.5 rounded-full transition-colors",
                active ? "bg-paper" : "bg-paper/35 hover:bg-paper/55",
              )}
              onClick={() => setIndex(slideIndex)}
            />
          );
        })}
      </div>
    </aside>
  );
}
