import Link from "next/link";
import { cn } from "@/lib/utils";
import { showNav, type ShowNavId } from "./content";

export function ShowNav({ current }: { current: ShowNavId }) {
  return (
    <nav aria-label="Rap Rampage">
      <ul className="mx-auto flex max-w-[var(--content-max)] gap-1 overflow-x-auto border-b border-paper/10 px-4 md:px-6">
        {showNav.map((item) => {
          const active = item.id === current;
          return (
            <li key={item.id} className="shrink-0">
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "-mb-px inline-flex min-h-12 items-center border-b-2 px-3 text-base font-semibold whitespace-nowrap",
                  active
                    ? "border-mic-gold text-paper"
                    : "border-transparent text-muted hover:text-paper",
                )}
              >
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
