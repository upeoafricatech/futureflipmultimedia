import Image from "next/image";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type MediaSlotProps = {
  src?: string | null;
  alt: string;
  /** Reserved for future Lottie JSON paths under /lotties */
  lottieSrc?: string | null;
  className?: string;
  priority?: boolean;
  sizes?: string;
  children?: ReactNode;
};

/**
 * Image-first media plane. When client photos or Lottie files arrive,
 * pass `src` or `lottieSrc`. The slot keeps aspect and atmosphere.
 */
export function MediaSlot({
  src,
  alt,
  lottieSrc,
  className,
  priority = false,
  sizes = "100vw",
  children,
}: MediaSlotProps) {
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-[var(--radius-media)] bg-studio",
        className,
      )}
      data-lottie={lottieSrc ?? undefined}
    >
      {src ? (
        <Image
          src={src}
          alt={alt}
          fill
          priority={priority}
          sizes={sizes}
          className="object-cover"
        />
      ) : (
        <div
          aria-hidden
          className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(245,184,46,0.22),transparent_50%),linear-gradient(145deg,#15224a,#0b1533)]"
        />
      )}
      {children}
    </div>
  );
}
