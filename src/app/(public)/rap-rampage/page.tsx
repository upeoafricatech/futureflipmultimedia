import { publishedShow, showMetadata } from "@/lib/shows/public";
import { RapRampageExperience } from "@/components/public/rap-rampage/rap-rampage-experience";
import { watchChannel } from "@/lib/youtube-server";
import { lineup } from "@/lib/youtube-channel";

export const generateMetadata = () => showMetadata("rap-rampage");

export default async function RapRampagePage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string | string[] }>;
}) {
  const params = await searchParams;
  const tab = Array.isArray(params.tab) ? params.tab[0] : params.tab;
  const page = await publishedShow("rap-rampage");
  const channel = await watchChannel();
  const videos = page.watch.videos.length
    ? lineup(
        channel.priority,
        page.watch.videos.map((v) => ({ id: v.videoId, title: v.title })),
      )
    : channel.videos;

  return <RapRampageExperience page={page} videos={videos} tab={tab} />;
}
