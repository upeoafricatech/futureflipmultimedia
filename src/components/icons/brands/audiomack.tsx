import { cn } from "@/lib/utils";

type AudiomackIconProps = {
  className?: string;
};

/**
 * Official Audiomack mark from styleguide.audiomack.com.
 * Served as the brand asset, not a hand-drawn recreation.
 */
export function AudiomackIcon({ className }: AudiomackIconProps) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- brand SVG asset
    <img
      src="/icons/brands/audiomack.svg"
      alt=""
      aria-hidden
      className={cn(
        "inline-block h-5 w-auto max-w-7 shrink-0 object-contain object-left",
        className,
      )}
    />
  );
}
