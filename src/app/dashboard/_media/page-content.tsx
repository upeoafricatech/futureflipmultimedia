import Link from "next/link";
import { Radio } from "lucide-react";
import { EventSchedule } from "@/components/public/event-schedule";
import { requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { watchChannel } from "@/lib/youtube-server";
import { savedVideos } from "@/lib/member-media";
import { MemberStage } from "./browser";

export async function MediaPage({ section }: { section: "watch" | "library" }) {
  const user = await requireUser("/dashboard/" + section);
  const db = await createClient();
  const [{ videos, live }, saved] = await Promise.all([
    watchChannel(),
    db
      .from("member_media")
      .select("media_key")
      .eq("member_id", user.sub)
      .eq("saved", true)
      .like("media_key", "youtube:%")
      .order("updated_at", { ascending: false }),
  ]);
  const library = section === "library";
  const list = savedVideos(saved.data ?? [], videos);
  return (
    <section className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-3xl font-semibold sm:text-4xl">
          {library ? "My library" : "Watch"}
        </h1>
        {!library && (
          <Link
            href="/watch/live"
            className="inline-flex min-h-11 items-center gap-2 rounded-control border border-line bg-paper px-3 text-sm font-semibold"
          >
            <Radio size={16} />
            {live ? "Watch live" : "Live player"}
          </Link>
        )}
      </div>
      {saved.error && (
        <p role="alert">Could not load your library. Refresh to try again.</p>
      )}
      {library && !list.length ? (
        !saved.error && (
          <div className="rounded-media border border-line bg-paper p-6">
            <p>Videos you save in Watch will appear here.</p>
            <Link
              className="mt-3 inline-flex min-h-11 items-center rounded-full bg-studio px-5 font-semibold text-paper"
              href="/dashboard/watch"
            >
              Browse videos
            </Link>
          </div>
        )
      ) : (
        <div className="rounded-media bg-stage p-3 text-paper sm:p-6">
          {!library && live && (
            <p className="mb-4 text-mic-gold">Live on YouTube · {live.title}</p>
          )}
          <MemberStage
            key={section}
            library={library}
            videos={library ? list : videos}
            saved={saved.error ? null : list.map((v) => v.id)}
          />
          {!library && <EventSchedule compact />}
        </div>
      )}
    </section>
  );
}
