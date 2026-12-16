import { Celebration } from "@/app/dashboard/classes/celebration";
import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, Trophy } from "lucide-react";
import { phase, standings, type Round } from "@/lib/voting";
export function VoteRoster({
  round: r,
  member = false,
  locked = false,
}: {
  round: Round;
  member?: boolean;
  locked?: boolean;
}) {
  const { ranked, total, leaders } = standings(r.choices);
  const open = phase(r) === "Open";
  return (
    <>
      {r.show_results && (
        <div className="my-6 flex flex-wrap text-center [overflow-wrap:anywhere] items-center justify-center gap-2 text-lg text-mic-gold">
          {total > 0 && <Celebration burst />}
          <Trophy className="size-5 shrink-0" />
          {!total
            ? "No votes were counted"
            : (leaders.length > 1 ? "Tied for first · " : "Most votes · ") +
              leaders.map((c) => c.name).join(", ")}
          {total > 0 && (
            <span className="shrink-0 text-sm text-muted">
              {total} {total === 1 ? "vote" : "votes"} overall
            </span>
          )}
        </div>
      )}
      <ul className="mt-8 grid grid-cols-1 gap-5 min-[520px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {(r.show_results ? ranked : r.choices).map((c, index) => (
          <li key={c.id} className="overflow-hidden rounded-media bg-studio">
            <div className="relative aspect-[4/5] overflow-hidden">
              {c.photo && (
                <Image
                  src={c.photo}
                  loading={index === 0 ? "eager" : "lazy"}
                  alt={c.alt ?? ""}
                  fill
                  sizes="(min-width:1280px) 25vw,(min-width:520px) 45vw,95vw"
                  className="object-cover object-top"
                />
              )}
              <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-night via-night/20 to-transparent p-5">
                <p className="text-sm text-mic-gold">{c.act}</p>
                <h3 className="mt-1 break-words text-2xl font-medium text-paper">
                  {c.name}
                </h3>
                {open && !locked && c.photo && (
                  <Link
                    className="mt-4 inline-flex min-h-12 items-center justify-between rounded-full bg-mic-gold px-5 font-semibold text-night"
                    href={
                      (member ? "/dashboard/votes?round=" : "/guest?round=") +
                      r.id +
                      "&pick=" +
                      c.id
                    }
                    aria-label={"Vote for " + c.name}
                  >
                    Vote <ArrowUpRight size={18} />
                  </Link>
                )}
                {r.show_results && (
                  <div className="mt-4">
                    <div className="flex justify-between text-sm">
                      <span>
                        {total > 0 &&
                          "#" +
                            (ranked.findIndex((x) => x.total === c.total) + 1) +
                            " · "}
                        {c.total} {c.total === 1 ? "vote" : "votes"}
                      </span>
                      <span>
                        {Math.round((100 * (c.total ?? 0)) / (total || 1))}%
                      </span>
                    </div>
                    <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-paper/20">
                      <div
                        className="h-full bg-mic-gold"
                        style={{
                          width: (100 * (c.total ?? 0)) / (total || 1) + "%",
                        }}
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
