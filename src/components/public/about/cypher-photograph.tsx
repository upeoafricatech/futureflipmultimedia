"use client";

import Image from "next/image";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import { useRef } from "react";

export function CypherPhotograph() {
  const frame = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: frame,
    offset: ["start end", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], ["-2%", "2%"]);
  return (
    <div
      ref={frame}
      className="relative aspect-[5/4] overflow-hidden bg-stage md:aspect-[3/2]"
    >
      <motion.div
        style={{ y: reduceMotion ? 0 : y }}
        className="absolute -inset-y-[3%] inset-x-0 motion-reduce:transform-none!"
      >
        <Image
          src="/images/rap-rampage/cypher-06.jpg"
          alt="An MC performs in the middle of a crowd at a Rap Rampage cypher."
          fill
          sizes="(min-width: 1200px) 600px, (min-width: 768px) 50vw, 100vw"
          className="object-cover"
        />
      </motion.div>
    </div>
  );
}
