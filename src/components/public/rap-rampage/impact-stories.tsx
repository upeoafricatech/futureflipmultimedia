"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { Stagger, StaggerItem } from "@/components/motion/stagger";
import type { RapPage } from "@/lib/shows/schema";
import { cn } from "@/lib/utils";

function Story({
  title,
  body,
  image,
  imageAlt,
  tall = false,
  focus = "object-center",
}: {
  title: string;
  body: string;
  image: string;
  imageAlt: string;
  tall?: boolean;
  focus?: string;
}) {
  const reduce = useReducedMotion();

  return (
    <article
      className={cn(
        "group relative h-full overflow-hidden rounded-[22px] border border-paper/12 shadow-[0_28px_70px_rgba(0,0,0,0.38)] transition-transform duration-300 hover:-translate-y-1",
        tall ? "min-h-[34rem]" : "min-h-72",
      )}
    >
      <motion.div
        className="absolute inset-0"
        animate={reduce ? undefined : { scale: [1, 1.05, 1] }}
        transition={
          reduce
            ? undefined
            : { duration: 16, repeat: Infinity, ease: "easeInOut" }
        }
      >
        <Image
          src={image}
          alt={imageAlt}
          fill
          sizes={
            tall
              ? "(min-width: 768px) 58vw, 100vw"
              : "(min-width: 768px) 40vw, 100vw"
          }
          className={cn("object-cover", focus)}
        />
      </motion.div>
      <div
        aria-hidden
        className="absolute inset-0 bg-[linear-gradient(to_top,#1e0021_0%,rgba(30,0,33,0.92)_22%,rgba(30,0,33,0.28)_46%,transparent_68%)]"
      />
      <div className="relative flex h-full flex-col items-center justify-end px-5 py-6 text-center md:px-7 md:py-7">
        <h3
          className={cn(
            "max-w-sm font-medium leading-tight tracking-tight text-paper",
            tall ? "text-3xl" : "text-2xl",
          )}
        >
          {title}
        </h3>
        <p className="mt-2 max-w-sm text-sm leading-relaxed text-paper/85 md:text-base">
          {body}
        </p>
      </div>
    </article>
  );
}

export function ImpactStories({ impact }: { impact: RapPage["impact"] }) {
  const [platform, careers, awareness] = impact.items;

  return (
    <Stagger className="mt-12 grid gap-4 md:grid-cols-12 md:grid-rows-2">
      <StaggerItem className="h-full md:col-span-7 md:row-span-2">
        <Story {...careers} tall focus="object-[center_70%]" />
      </StaggerItem>
      <StaggerItem className="h-full md:col-span-5">
        <Story {...platform} focus="object-[center_62%]" />
      </StaggerItem>
      <StaggerItem className="h-full md:col-span-5">
        <Story {...awareness} focus="object-[center_42%]" />
      </StaggerItem>
    </Stagger>
  );
}
