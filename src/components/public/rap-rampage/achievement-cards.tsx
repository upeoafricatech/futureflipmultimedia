"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";
import { Stagger, StaggerItem } from "@/components/motion/stagger";
import type { RapPage } from "@/lib/shows/schema";
import { cn } from "@/lib/utils";

function Photo({
  src,
  alt,
  className,
}: {
  src: string;
  alt: string;
  className?: string;
}) {
  const reduce = useReducedMotion();

  return (
    <div className={cn("relative h-full w-full overflow-hidden", className)}>
      <motion.div
        className="absolute inset-0"
        animate={reduce ? undefined : { scale: [1, 1.06, 1] }}
        transition={
          reduce
            ? undefined
            : { duration: 16, repeat: Infinity, ease: "easeInOut" }
        }
      >
        <Image
          src={src}
          alt={alt}
          fill
          sizes="(min-width: 768px) 50vw, 100vw"
          className="object-cover object-center"
        />
      </motion.div>
    </div>
  );
}

function Card({
  title,
  body,
  reverse = false,
  media,
}: {
  title: string;
  body: string;
  reverse?: boolean;
  media: ReactNode;
}) {
  return (
    <article className="relative overflow-hidden rounded-[22px] border border-paper/12 bg-[linear-gradient(145deg,#4a0a56_0%,#37003c_42%,#1e0021_100%)] shadow-[0_28px_70px_rgba(0,0,0,0.38),inset_0_1px_0_rgba(255,255,255,0.12)] transition-transform duration-300 hover:-translate-y-1">
      <div
        aria-hidden
        className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-[radial-gradient(circle,rgba(255,140,0,0.28),transparent_68%)]"
      />
      <div className="relative grid md:grid-cols-2">
        <div className={cn("relative min-h-80", reverse && "md:order-2")}>
          <div className="absolute inset-0">{media}</div>
          <div
            aria-hidden
            className={cn(
              "pointer-events-none absolute inset-0 max-md:bg-gradient-to-t max-md:from-[#37003c] max-md:via-[#37003c]/20 max-md:to-transparent",
              reverse
                ? "md:bg-gradient-to-r md:from-[#37003c] md:via-[#37003c]/20 md:to-transparent"
                : "md:bg-gradient-to-l md:from-[#37003c] md:via-[#37003c]/20 md:to-transparent",
            )}
          />
        </div>
        <div className="flex flex-col items-center justify-center px-6 py-10 text-center md:px-10 md:py-14">
          <h3 className="max-w-md text-3xl font-medium leading-tight tracking-tight text-paper md:text-4xl">
            {title}
          </h3>
          <p className="mt-4 max-w-md text-base leading-relaxed text-muted">
            {body}
          </p>
        </div>
      </div>
    </article>
  );
}

export function AchievementCards({
  achievements,
  studioTitle,
  studioLead,
  studioPhotos,
}: RapPage["achievements"]) {
  return (
    <Stagger className="mt-14 space-y-6">
      <StaggerItem>
        <Card
          title={studioTitle}
          body={studioLead}
          media={
            <div className="grid h-full grid-cols-2">
              {studioPhotos.map((photo) => (
                <Photo key={photo.src} src={photo.src} alt={photo.alt} />
              ))}
            </div>
          }
        />
      </StaggerItem>
      {achievements.map((item, index) => (
        <StaggerItem key={item.title}>
          <Card
            title={item.title}
            body={item.body}
            reverse={index % 2 === 1}
            media={<Photo src={item.image} alt={item.imageAlt} />}
          />
        </StaggerItem>
      ))}
    </Stagger>
  );
}
