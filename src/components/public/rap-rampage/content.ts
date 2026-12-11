/**
 * Copy from docs/content/from-html-draft.md (rap-rampage, plus ARMY
 * finalist names in the vote section). Official URLs from docs/PRD.md.
 *
 * Audience totals are intentionally absent: the source files disagree,
 * and the PRD says not to hard-code them. The prize stays "Le 100,000"
 * as written. No leone currency code is added.
 */

export const atmosphere = {
  home: "/images/heroes/home.jpg",
  legal: "/images/heroes/legal.jpg",
  alt: "Abstract navy graphic",
} as const;

export const outbound = {
  youtube: "https://www.youtube.com/channel/UCYjsXDtpT_3sbc4yf3Nv-RA",
  hogDonBorn: "https://www.youtube.com/watch?v=JliTptW6Sl0",
  allGameFinal: "https://www.youtube.com/watch?v=p2S98wf2ZYE",
  facebook: "https://www.facebook.com/rampagesl",
  tiktok: "https://www.tiktok.com/@rap_rampage",
  audiomackArmy: "https://audiomack.com/raprampagearmy",
  audiomackRayBoyBlu: "https://audiomack.com/ray-boy-blu-official",
} as const;

export const voteHref = "/vote";
export const contactHref = "/contact";
export const phoneDisplay = "+232 79 04 51 09";
export const phoneHref = "tel:+23279045109";

export const showNav = [
  { id: "overview", href: "/rap-rampage", label: "Overview" },
  { id: "champions", href: "/rap-rampage/champions", label: "Champions" },
  { id: "army", href: "/rap-rampage/army", label: "Army" },
  { id: "studio", href: "/rap-rampage/studio", label: "Studio" },
  { id: "gallery", href: "/rap-rampage/gallery", label: "Gallery" },
] as const;

export type ShowNavId = (typeof showNav)[number]["id"];

export const facts = [
  { value: "2022", label: "Year launched" },
  { value: "4 years", label: "Of youth impact" },
  { value: "Twice a week", label: "One-hour show" },
  { value: "Le 100,000", label: "Winning prize", accent: true },
] as const;

export const about = [
  "Rap Rampage is a dynamic rapping competition created to empower young people in Sierra Leone through music, while confronting one of the country’s most serious social issues: drug abuse. Launched in 2022, the show is now in its fourth season and has grown from a local competition into a platform that reaches audiences across television, radio and social media.",
  "With drug abuse a growing concern among young people, Rap Rampage uses music as a tool for change. Contestants bring their stories, talent and energy to the stage, and audiences are reminded that creativity and healthy choices go hand in hand.",
] as const;

export const aboutMedia = {
  id: "about-stage",
  src: atmosphere.home,
  alt: atmosphere.alt,
  lottieSrc: null,
  caption: "Show photograph to be announced.",
} as const;

export const impact = {
  pull: "For four years, Rap Rampage has been more than a competition.",
  support:
    "It has been a space where young people are heard, supported and given a real chance to grow.",
  items: [
    {
      title: "A creative platform",
      body: "Since 2022, Rap Rampage has given young people a space to express themselves, develop their talent and build community.",
    },
    {
      title: "Careers launched",
      body: "Many participants have started music careers, gaining exposure, mentorship and networking opportunities in the industry.",
    },
    {
      title: "Awareness raised",
      body: "Beyond the competition, the show has raised awareness of the dangers of drug abuse and inspired healthier life choices.",
    },
  ],
} as const;

export const achievementLead =
  "Beyond giving young people a stage to shine, Rap Rampage has built a recording studio where participants learn music production, mixing and mastering, photography and videography, sound engineering and TV presenting. After their training, they can be hired at the studio, turning a passion into a livelihood.";

export const achievements = [
  {
    title: "Self-esteem built",
    body: "Embracing youths once seen as wayward and dangerous.",
  },
  {
    title: "Communities united",
    body: "Through rap battles and community engagement.",
  },
  {
    title: "Entertainment refreshed",
    body: "Fresh content and unique young talents.",
  },
  {
    title: "Winners transformed",
    body: "Changed lives, financially and career-wise.",
  },
  {
    title: "Education supported",
    body: "Contributing to educational growth and sustainability.",
  },
] as const;

export const showPaths = [
  {
    href: "/rap-rampage/champions",
    index: "01",
    title: "Champions",
    body: "Ray Boy Blu, Korvayah and Spiff Apiff. Each season’s winner has carried the name into a music career.",
  },
  {
    href: "/rap-rampage/army",
    index: "02",
    title: "Rap Rampage ARMY",
    body: "Finalists from Seasons 1 and 2, and the records “All Game Final” and “7 Kings”.",
  },
  {
    href: "/rap-rampage/studio",
    index: "03",
    title: "Studio",
    body: "Where raw talent becomes finished music, and training can turn into paid work.",
  },
  {
    href: "/rap-rampage/gallery",
    index: "04",
    title: "In action",
    body: "The cypher on the ground, with presenters Ibrahim Bobson Dumbuya and Nyamakoro Marrah.",
  },
] as const;

export const prize = {
  amount: "Le 100,000",
  body: "Every season of Rap Rampage ends with a winner who takes home Le 100,000. The prize is more than money: past winners have seen their lives change both financially and in their careers, helped by the exposure and connections that come with winning on a platform of this reach.",
} as const;

export type WatchItem = {
  platform?: string;
  title: string;
  href?: string;
  cta?: string;
  note?: string;
};

export const officialLinks: WatchItem[] = [
  {
    platform: "YouTube",
    title: "Rap Rampage official channel",
    href: outbound.youtube,
    cta: "Watch on YouTube",
  },
  {
    platform: "YouTube",
    title: "Korvayah x Ray Boy Blu, “Hog Don Born” (official video)",
    href: outbound.hogDonBorn,
    cta: "Watch on YouTube",
  },
  {
    platform: "YouTube",
    title: "Rap Rampage ARMY, “All Game Final”",
    href: outbound.allGameFinal,
    cta: "Watch on YouTube",
  },
  {
    platform: "Facebook",
    title: "Rap Rampage",
    href: outbound.facebook,
    cta: "Open Facebook",
  },
  {
    platform: "TikTok",
    title: "@rap_rampage",
    href: outbound.tiktok,
    cta: "Open TikTok",
  },
  {
    platform: "Audiomack",
    title: "Rap Rampage ARMY",
    href: outbound.audiomackArmy,
    cta: "Listen on Audiomack",
  },
  {
    platform: "Audiomack",
    title: "Ray Boy Blu",
    href: outbound.audiomackRayBoyBlu,
    cta: "Listen on Audiomack",
  },
];

export const broadcast = {
  body: "Rap Rampage airs as a one-hour show twice a week on Slik TV and Epic Radio in Freetown, and is streamed live on the official YouTube, Facebook and TikTok pages. It is also shared on partner stations’ pages.",
  figures: "Audience figures are to be announced.",
} as const;

export const join = {
  title: "Empower youth. Make noise for change.",
  place: "Freetown, Sierra Leone",
} as const;

export type ChampionSong = {
  title: string;
  detail?: string;
};

export type ChampionLink = {
  href: string;
  label: string;
};

export type SwapMedia = {
  id: string;
  src: string;
  alt: string;
  /** Reserved for a future file under /lotties. No player is loaded yet. */
  lottieSrc: string | null;
  caption?: string;
};

export type Champion = {
  id: string;
  name: string;
  season: string;
  bio: string;
  songs: ChampionSong[];
  songsNote?: string;
  links: ChampionLink[];
  media: SwapMedia;
};

export const champions: Champion[] = [
  {
    id: "ray-boy-blu",
    name: "Ray Boy Blu",
    season: "Season 1 champion",
    bio: "Celebrated as the champion of Rap Rampage Season One, Ray Boy Blu is a Freetown rapper who has continued to build his career under FutureFlip Multimedia. He has released music including “Eyes on the Bag” and a “Freetown to You” freestyle, and features on the Rap Rampage ARMY tracks.",
    songs: [
      { title: "Eyes on the Bag" },
      { title: "Freetown to You", detail: "Freestyle" },
    ],
    links: [
      {
        href: outbound.audiomackRayBoyBlu,
        label: "Listen on Audiomack",
      },
      {
        href: outbound.hogDonBorn,
        label: "Watch “Hog Don Born”",
      },
    ],
    media: {
      id: "champion-ray-boy-blu",
      src: atmosphere.home,
      alt: atmosphere.alt,
      lottieSrc: null,
      caption: "Portrait to be announced.",
    },
  },
  {
    id: "korvayah",
    name: "Korvayah",
    season: "Season 2 champion",
    bio: "Born Prinze Korvayah Sesay and previously known as ICE, Korvayah rose to prominence as the champion of Rap Rampage 2.0. He built a name as a relentless battle rapper on AYV Cypher and is the voice behind the hit “Aberdeen Roundabout”.",
    songs: [
      { title: "Aberdeen Roundabout" },
      { title: "Hog Don Born", detail: "With Ray Boy Blu" },
    ],
    links: [
      {
        href: outbound.hogDonBorn,
        label: "Watch “Hog Don Born”",
      },
    ],
    media: {
      id: "champion-korvayah",
      src: atmosphere.legal,
      alt: atmosphere.alt,
      lottieSrc: null,
      caption: "Portrait to be announced.",
    },
  },
  {
    id: "spiff-apiff",
    name: "Spiff Apiff",
    season: "Season 3 champion",
    bio: "Spiff Apiff was crowned champion of Rap Rampage 3.0, joining Ray Boy Blu and Korvayah as part of the show’s line-up of title holders. Follow his journey on the official Rap Rampage pages.",
    songs: [],
    songsNote: "Songs to be announced.",
    links: [
      { href: outbound.youtube, label: "Watch on YouTube" },
      { href: outbound.facebook, label: "Open Facebook" },
      { href: outbound.tiktok, label: "Open TikTok" },
    ],
    media: {
      id: "champion-spiff-apiff",
      src: atmosphere.home,
      alt: atmosphere.alt,
      lottieSrc: null,
      caption: "Portrait to be announced.",
    },
  },
];

export const seasonFour = {
  label: "Season 4",
  title: "Champion to be announced.",
  body: "The finale date and the contestant list are to be announced.",
} as const;

export const armyStory = [
  "The Rap Rampage ARMY is a collective of elite rappers who emerged as finalists in Seasons 1 and 2. Formed to promote and celebrate these standout MCs, the ARMY stands for unity, lyrical excellence and the relentless spirit of the culture.",
  "Its members defend and uplift the Rap Rampage brand on stage, online and in the streets, and have released collaborations such as “All Game Final” and “7 Kings”.",
] as const;

export const armyReleases: WatchItem[] = [
  {
    platform: "YouTube",
    title: "“All Game Final”",
    href: outbound.allGameFinal,
    cta: "Watch on YouTube",
  },
  {
    platform: "Audiomack",
    title: "Rap Rampage ARMY",
    href: outbound.audiomackArmy,
    cta: "Listen on Audiomack",
  },
  {
    title: "“7 Kings”",
    note: "Official link to be announced.",
  },
];

export const armyMembers = [
  { name: "Amazing", meta: "Rap Rampage ARMY finalist" },
  { name: "OG Too Sweet", meta: "Rap Rampage ARMY finalist" },
  { name: "Dhopest Rankin", meta: "Rap Rampage ARMY finalist" },
  { name: "1 King Komeh", meta: "Rap Rampage ARMY finalist" },
] as const;

export const armyRosterNote =
  "Finalists include the MCs named here. The organiser updates this list for the current season.";

export const armyFeature = {
  before: "Ray Boy Blu features on the Rap Rampage ARMY tracks.",
  href: "/rap-rampage/champions#ray-boy-blu",
  label: "Meet the champions",
} as const;

export const studioLead =
  "With studio monitors, a MIDI keyboard and music production software, it gives young artists a place to write, record and produce, and to learn the craft behind the sound.";

export const studioTraining =
  "Participants learn music production, mixing and mastering, photography and videography, sound engineering and TV presenting. After their training, they can be hired at the studio, turning a passion into a livelihood.";

export const studioEquipment = [
  { value: "Studio monitors" },
  { value: "MIDI keyboard" },
  { value: "Music production software" },
] as const;

export const studioSkills = [
  "Music production",
  "Mixing and mastering",
  "Photography and videography",
  "Sound engineering",
  "TV presenting",
] as const;

export const studioMedia: SwapMedia[] = [
  {
    id: "studio-room",
    src: atmosphere.legal,
    alt: atmosphere.alt,
    lottieSrc: null,
  },
  {
    id: "studio-desk",
    src: atmosphere.home,
    alt: atmosphere.alt,
    lottieSrc: null,
  },
];

export const galleryLead =
  "The Rap Rampage Cypher takes the competition into the community, where MCs, hosts and fans come together on location.";

export const galleryPresenters = {
  names: "Ibrahim Bobson Dumbuya and Nyamakoro Marrah",
  role: "Presenters, on the mics. Their photograph is to be announced.",
} as const;

export const galleryMedia: SwapMedia[] = [
  {
    id: "gallery-cypher",
    src: atmosphere.home,
    alt: atmosphere.alt,
    lottieSrc: null,
    caption: "Cypher photograph to be announced.",
  },
  {
    id: "gallery-presenters",
    src: atmosphere.legal,
    alt: atmosphere.alt,
    lottieSrc: null,
    caption: "Presenters photograph to be announced.",
  },
  {
    id: "gallery-crowd",
    src: atmosphere.home,
    alt: atmosphere.alt,
    lottieSrc: null,
    caption: "Crowd photograph to be announced.",
  },
];
