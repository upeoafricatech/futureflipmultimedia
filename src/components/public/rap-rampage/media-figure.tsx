import { MediaSlot } from "@/components/public/media-slot";
import { cn } from "@/lib/utils";

const standInSrc = new Set([
  "/images/heroes/home.jpg",
  "/images/heroes/legal.jpg",
]);

type MediaFigureProps = {
  id: string;
  src: string;
  alt: string;
  lottieSrc?: string | null;
  caption?: string;
  frameClassName?: string;
  sizes?: string;
  priority?: boolean;
  className?: string;
};

/**
 * Framed photograph. Replace `src` when a real image arrives, or set
 * `lottieSrc` to a file under /lotties. The slot keeps the crop either way.
 */
export function MediaFigure({
  id,
  src,
  alt,
  lottieSrc = null,
  caption,
  frameClassName,
  sizes = "(min-width: 768px) 40vw, 100vw",
  priority = false,
  className,
}: MediaFigureProps) {
  return (
    <figure data-media-id={id} className={cn("w-full", className)}>
      <MediaSlot
        src={src}
        alt={alt}
        lottieSrc={lottieSrc}
        sizes={sizes}
        priority={priority}
        className={cn("w-full", frameClassName ?? "aspect-[4/5]")}
      >
        <div
          aria-hidden
          className={cn(
            "pointer-events-none absolute inset-0 ring-1 ring-inset ring-paper/20",
            standInSrc.has(src) &&
              "bg-[radial-gradient(circle_at_28%_18%,rgba(245,184,46,0.38),transparent_42%),linear-gradient(165deg,rgba(21,34,74,0.15),rgba(11,21,51,0.72))]",
          )}
        />
      </MediaSlot>
      {caption ? (
        <figcaption className="mt-3 text-base text-muted">{caption}</figcaption>
      ) : null}
    </figure>
  );
}
