import Image from "next/image";
import { Mic2, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

const cardChrome =
  "flex h-full flex-col overflow-hidden rounded-[20px] border border-paper/10 bg-[linear-gradient(180deg,#3d0848_0%,#24002a_100%)] shadow-[0_18px_40px_rgba(0,0,0,0.28),inset_0_1px_0_rgba(255,255,255,0.08)]";

export type PortraitPerson = {
  name: string;
  role: string;
  image?: string;
  mark?: string;
};

function initials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function PersonPortraitCard({
  person,
  active = false,
  children,
}: {
  person: PortraitPerson;
  active?: boolean;
  children?: ReactNode;
}) {
  const mark = person.mark || initials(person.name);

  return (
    <article className={cn(cardChrome, active && "border-paper")}>
      {person.image ? (
        <div className="relative aspect-[3/4] w-full bg-[#1a061f]">
          <Image
            src={person.image}
            alt={person.name}
            fill
            sizes="(min-width: 1024px) 280px, (min-width: 640px) 45vw, 100vw"
            className="object-contain object-center"
          />
        </div>
      ) : (
        <div className="relative aspect-[3/4] w-full overflow-hidden">
          <div
            aria-hidden
            className="absolute inset-0 bg-[radial-gradient(circle_at_50%_18%,rgba(245,184,46,0.28),transparent_42%),linear-gradient(180deg,#5a1470,#1e0021)]"
          />
          <p className="absolute inset-0 grid place-items-center text-4xl font-medium tracking-tight text-paper">
            {mark}
          </p>
          <p className="absolute inset-x-0 bottom-3 text-center text-xs text-paper/70">
            Photograph to come
          </p>
        </div>
      )}
      <div className="flex flex-1 flex-col px-3 py-4 text-center">
        <h3 className="text-base font-medium leading-snug tracking-tight text-paper">
          {person.name}
        </h3>
        <p className="mt-0.5 text-sm text-muted">{person.role}</p>
        {children}
      </div>
    </article>
  );
}

export function PersonPortraitPlaceholder({
  name,
  role,
  icon: Icon = Mic2,
}: {
  name: string;
  role: string;
  icon?: LucideIcon;
}) {
  return (
    <article className={cardChrome}>
      <div className="relative grid aspect-[3/4] w-full place-items-center bg-[radial-gradient(circle_at_50%_18%,rgba(245,184,46,0.22),transparent_46%),linear-gradient(180deg,#5a1470,#1e0021)]">
        <span className="grid size-14 place-items-center rounded-full border border-mic-gold/35 bg-night/40 text-mic-gold">
          <Icon className="size-6" aria-hidden />
        </span>
      </div>
      <div className="flex flex-1 flex-col px-3 py-4 text-center">
        <h3 className="text-base font-medium leading-snug tracking-tight text-paper">
          {name}
        </h3>
        <p className="mt-0.5 text-sm text-muted">{role}</p>
      </div>
    </article>
  );
}

export const personCardGridClass = "grid grid-cols-2 gap-4 lg:grid-cols-4";
