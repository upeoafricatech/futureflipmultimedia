import { cn } from "@/lib/utils";

type SectionHeadingProps = {
  id: string;
  title: string;
  eyebrow?: string;
  lede?: string;
  titleClassName?: string;
};

export function SectionHeading({
  id,
  title,
  eyebrow,
  lede,
  titleClassName,
}: SectionHeadingProps) {
  return (
    <header className="max-w-3xl">
      {eyebrow ? (
        <p className="text-base font-medium text-mic-gold">{eyebrow}</p>
      ) : null}
      <h2
        id={id}
        className={cn(
          "text-4xl leading-none text-paper md:text-6xl",
          eyebrow && "mt-3",
          titleClassName,
        )}
      >
        {title}
      </h2>
      {lede ? (
        <p className="mt-5 max-w-2xl text-lg text-muted">{lede}</p>
      ) : null}
    </header>
  );
}
