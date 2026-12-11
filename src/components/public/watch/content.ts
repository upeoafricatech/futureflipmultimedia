export const watchLinks = {
  youtubeChannel: "https://www.youtube.com/channel/UCYjsXDtpT_3sbc4yf3Nv-RA",
  hogDonBorn: "https://www.youtube.com/watch?v=JliTptW6Sl0",
  allGameFinal: "https://www.youtube.com/watch?v=p2S98wf2ZYE",
  facebook: "https://www.facebook.com/rampagesl",
  tiktok: "https://www.tiktok.com/@rap_rampage",
  audiomackArmy: "https://audiomack.com/raprampagearmy",
  audiomackRayBoyBlu: "https://audiomack.com/ray-boy-blu-official",
} as const;

const youtubeChannelId = "UCYjsXDtpT_3sbc4yf3Nv-RA";

function youtubeEmbed(videoId: string) {
  return `https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0`;
}

export type WatchChannel = {
  name: string;
  detail: string;
  href?: string;
  action?: string;
};

export const channels: readonly WatchChannel[] = [
  {
    name: "Slik TV",
    detail:
      "Channel 37. Rap Rampage and Dance Plus are broadcast here in Freetown.",
  },
  {
    name: "Epic Radio",
    detail:
      "99.3 FM. Rap Rampage and Dance Plus are broadcast here in Freetown.",
  },
  {
    name: "YouTube",
    detail: "Rap Rampage official channel.",
    href: watchLinks.youtubeChannel,
    action: "Open YouTube",
  },
  {
    name: "Facebook",
    detail: "Rap Rampage on Facebook.",
    href: watchLinks.facebook,
    action: "Open Facebook",
  },
  {
    name: "TikTok",
    detail: "@rap_rampage",
    href: watchLinks.tiktok,
    action: "Open TikTok",
  },
];

export type ShowVideo = {
  id: string;
  show: string;
  title: string;
  kicker: string;
  posterSrc: string;
  embedUrl: string;
  externalHref: string;
  externalLabel: string;
};

export const rapRampageVideos: readonly ShowVideo[] = [
  {
    id: "hog-don-born",
    show: "Rap Rampage",
    title: "Hog Don Born",
    kicker: "Korvayah x Ray Boy Blu · Official video",
    posterSrc: "/images/heroes/home.jpg",
    embedUrl: youtubeEmbed("JliTptW6Sl0"),
    externalHref: watchLinks.hogDonBorn,
    externalLabel: "Open on YouTube",
  },
  {
    id: "all-game-final",
    show: "Rap Rampage",
    title: "All Game Final",
    kicker: "Rap Rampage ARMY",
    posterSrc: "/images/heroes/nav-atmosphere.jpg",
    embedUrl: youtubeEmbed("p2S98wf2ZYE"),
    externalHref: watchLinks.allGameFinal,
    externalLabel: "Open on YouTube",
  },
];

/** No Dance Plus performance videos are published in the source. */
export const dancePlusVideos: readonly ShowVideo[] = [];

export const listenLinks = [
  {
    label: "Rap Rampage ARMY on Audiomack",
    href: watchLinks.audiomackArmy,
  },
  {
    label: "Ray Boy Blu on Audiomack",
    href: watchLinks.audiomackRayBoyBlu,
  },
] as const;

export const weeklySchedule = [
  {
    show: "Rap Rampage",
    when: "To be announced",
    detail:
      "A one-hour show, twice a week, on Slik TV and Epic Radio in Freetown, and streamed on YouTube, Facebook and TikTok. Days and times are to be announced.",
  },
  {
    show: "Dance Plus",
    when: "To be announced",
    detail:
      "Broadcast on Slik TV Channel 37 and Epic Radio 99.3 FM, and shared on YouTube, Facebook and TikTok. The weekly slot is to be announced.",
  },
] as const;

export const livePlayer: ShowVideo = {
  id: "youtube-live",
  show: "Rap Rampage",
  title: "YouTube live",
  kicker: "Rap Rampage channel",
  posterSrc: "/images/heroes/nav-atmosphere.jpg",
  embedUrl: `https://www.youtube-nocookie.com/embed/live_stream?channel=${youtubeChannelId}&autoplay=1&rel=0`,
  externalHref: watchLinks.youtubeChannel,
  externalLabel: "Open the YouTube channel",
};

export const watchHeroImage = {
  src: "/images/heroes/nav-atmosphere.jpg",
  alt: "Abstract navy graphic",
} as const;
