import Image from "next/image";
import { Stagger, StaggerItem } from "@/components/motion/stagger";
import type { RapPage } from "@/lib/shows/schema";
import { cn } from "@/lib/utils";

const frames = [
  "col-span-2 aspect-[16/10] lg:row-span-2 lg:aspect-auto",
  "aspect-[4/3]",
  "aspect-[4/3]",
  "aspect-[4/3]",
  "aspect-[4/3]",
  "col-span-2 aspect-[16/9] lg:aspect-[8/3]",
  "aspect-[4/3]",
  "aspect-[4/3]",
] as const;

export function CypherGallery({ photos: cypherPhotos }: RapPage["gallery"]) {
  return (
    <Stagger className="mt-10 grid grid-cols-2 gap-3 lg:grid-cols-4">
      {cypherPhotos.map((photo, index) => (
        <StaggerItem
          key={photo.src}
          className={cn(
            "group relative overflow-hidden rounded-[22px] bg-[#1a061f]",
            frames[index] ?? "aspect-[4/3]",
          )}
        >
          <Image
            src={photo.src}
            alt={photo.alt}
            fill
            sizes={
              index === 0
                ? "(min-width: 1024px) 50vw, 100vw"
                : "(min-width: 1024px) 25vw, 50vw"
            }
            className="object-cover object-center motion-safe:transition-transform motion-safe:duration-700 motion-safe:group-hover:scale-[1.04]"
          />
        </StaggerItem>
      ))}
    </Stagger>
  );
}
