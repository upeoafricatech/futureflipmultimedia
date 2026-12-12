import { ArrowRight } from "lucide-react";
import { latestRapRampageVideos } from "@/lib/youtube-channel";
import { ChannelStage } from "./rap-rampage/channel-stage";
import { Section } from "./rap-rampage/section";
import { SectionHeading } from "./rap-rampage/section-heading";
import { ActionLink } from "./rap-rampage/action-link";

export async function HomeWatch() {
  const videos = await latestRapRampageVideos();
  return (
    <Section
      id="watch"
      labelledBy="episodes-heading"
      tone="studio"
      className="scroll-mt-14 lg:scroll-mt-24"
    >
      <div className="flex flex-wrap items-center justify-between gap-x-4">
        <SectionHeading id="episodes-heading" title="Watch Rap Rampage" />
        <ActionLink href="/watch" variant="inline">
          All videos <ArrowRight aria-hidden className="size-4" />
        </ActionLink>
      </div>
      <ChannelStage videos={videos.slice(0, 4)} className="mt-5" />
      <p className="mt-6 border-t border-paper/15 pt-5 text-center text-balance text-muted">
        On air twice a week on{" "}
        <span className="text-paper">Slik TV Channel 37</span> and{" "}
        <span className="text-paper">Epic Radio 99.3 FM</span>
      </p>
    </Section>
  );
}
