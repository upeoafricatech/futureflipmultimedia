import { Mic2, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

export function EmptyStage({
  title,
  body,
  actions,
  icon: Icon = Mic2,
}: {
  title: string;
  body: string;
  actions?: ReactNode;
  icon?: LucideIcon;
}) {
  return (
    <div className="relative overflow-hidden rounded-[24px] border border-paper/12 bg-[linear-gradient(165deg,#3a0846_0%,#1e0021_62%)] px-6 py-14 text-center shadow-[0_18px_40px_rgba(0,0,0,0.22),inset_0_1px_0_rgba(255,255,255,0.08)] md:px-12 md:py-16">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-[radial-gradient(ellipse_at_50%_0%,rgba(245,184,46,0.18),transparent_70%)]"
      />
      <div className="relative mx-auto max-w-xl">
        <span className="mx-auto grid size-14 place-items-center rounded-full border border-mic-gold/35 bg-night/40 text-mic-gold">
          <Icon className="size-6" aria-hidden />
        </span>
        <h3 className="mt-6 text-2xl font-medium tracking-tight text-paper md:text-3xl">
          {title}
        </h3>
        <p className="mt-3 text-base leading-relaxed text-muted">{body}</p>
        {actions ? (
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            {actions}
          </div>
        ) : null}
      </div>
    </div>
  );
}
