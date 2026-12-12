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
  { id: "overview", label: "Overview" },
  { id: "champions", label: "Champions" },
  { id: "army", label: "Army" },
  { id: "studio", label: "Studio" },
  { id: "gallery", label: "Gallery" },
] as const;

export type ShowNavId = (typeof showNav)[number]["id"];

/** Deep links into the in-page Rap Rampage tabs. */
export const showTabHref = {
  overview: "/rap-rampage#about",
  champions: "/rap-rampage#seasons",
  army: "/rap-rampage#army",
  studio: "/rap-rampage#achievements",
  gallery: "/rap-rampage#in-action",
} as const satisfies Record<ShowNavId, string>;

export const facts = [
  { value: "2022", label: "Year launched" },
  { value: "4 years", label: "Of youth impact" },
  { value: "Twice a week", label: "One-hour show" },
  { value: "Le 100,000", label: "Winning prize", accent: true },
] as const;

export type AboutRun = {
  text: string;
  brush?: boolean;
};

export const about: readonly (readonly AboutRun[])[] = [
  [
    { text: "Rap Rampage is a dynamic rapping competition created to " },
    { text: "empower young people", brush: true },
    {
      text: " in Sierra Leone through music, while confronting one of the country’s most serious social issues: ",
    },
    { text: "drug abuse", brush: true },
    { text: ". Launched in 2022, the show is now in its " },
    { text: "fourth season", brush: true },
    {
      text: " and has grown from a local competition into a platform that reaches audiences across television, radio and social media.",
    },
  ],
  [
    {
      text: "With drug abuse a growing concern among young people, Rap Rampage uses ",
    },
    { text: "music as a tool for change", brush: true },
    {
      text: ". Contestants bring their stories, talent and energy to the stage, and audiences are reminded that creativity and ",
    },
    { text: "healthy choices", brush: true },
    { text: " go hand in hand." },
  ],
];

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
      image: "/images/rap-rampage/cypher-03.jpg",
      imageAlt: "Young people gathered at the Rap Rampage cypher",
    },
    {
      title: "Careers launched",
      body: "Many participants have started music careers, gaining exposure, mentorship and networking opportunities in the industry.",
      image: "/images/rap-rampage/spiff-apiff-1.jpg",
      imageAlt: "Spiff Apiff",
    },
    {
      title: "Awareness raised",
      body: "Beyond the competition, the show has raised awareness of the dangers of drug abuse and inspired healthier life choices.",
      image: "/images/rap-rampage/cypher-05.jpg",
      imageAlt: "Fans holding messages at the Rap Rampage cypher",
    },
  ],
} as const;

export const achievementLead =
  "A stage gets them heard. A studio they can use gets the song finished, and the training around it can become paid work. That is the part of Rap Rampage a partner can stand behind.";

export const achievements = [
  {
    title: "Youths once written off, now heard",
    body: "These are young people who had already been called wayward and dangerous. A mic and a stage that expects something of them changes that, for the artist and for the city watching.",
    image: "/images/rap-rampage/korvayah-1.jpg",
    imageAlt: "Korvayah",
  },
  {
    title: "Drug and substance abuse faced in the community",
    body: "The cypher takes the battles to the community, where MCs, hosts and fans meet on location. The music carries a plain warning about drug abuse to the people who need it.",
    image: "/images/rap-rampage/cypher-04.jpg",
    imageAlt: "The Rap Rampage cypher crowd",
  },
  {
    title: "Young talent on television, radio and social",
    body: "A one-hour show, twice a week, on Slik TV, Epic Radio, and the official YouTube, Facebook and TikTok pages. It is airtime a young artist in Freetown cannot buy alone.",
    image: "/images/rap-rampage/cypher-presenters.jpg",
    imageAlt: "Rap Rampage presenters Ibrahim Bobson Dumbuya and Nyamakoro Marrah",
  },
  {
    title: "Lives changed in money and career",
    body: "The champion takes home Le 100,000. Ray Boy Blu, Korvayah and Spiff Apiff then kept going, with records and work under the Rap Rampage name. The prize opens the door. The platform is what they walk through.",
    image: "/images/rap-rampage/ray-boy-blu-1.jpg",
    imageAlt: "Ray Boy Blu",
  },
  {
    title: "Training turned into paid work",
    body: "Beside the music they learn mixing and mastering, photography, video, sound engineering and TV presenting. When the training is done, the studio can hire them, so a passion has a way to become a livelihood.",
    image: "/images/rap-rampage/studio-desk.jpg",
    imageAlt: "Studio monitors, a screen and a MIDI keyboard in the Rap Rampage studio",
  },
] as const;

export const showPaths = [
  {
    id: "champions" as const,
    index: "01",
    title: "Champions",
    body: "Ray Boy Blu, Korvayah and Spiff Apiff. Each season’s winner has carried the name into a music career.",
  },
  {
    id: "army" as const,
    index: "02",
    title: "Rap Rampage ARMY",
    body: "Finalists from Seasons 1 and 2, and the records “All Game Final” and “7 Kings”.",
  },
  {
    id: "studio" as const,
    index: "03",
    title: "Studio",
    body: "Young artists finish their music here, without a studio bill they cannot afford.",
  },
  {
    id: "gallery" as const,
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
      src: "/images/vote/ray-boy-blu.jpg",
      alt: "Ray Boy Blu",
      lottieSrc: null,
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
      src: "/images/vote/korvayah.jpg",
      alt: "Korvayah",
      lottieSrc: null,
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
      src: "/images/vote/spiff-apiff.jpg",
      alt: "Spiff Apiff",
      lottieSrc: null,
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
];

export const armyMembers = [
  { id: "amazing", name: "Amazing", role: "Rap Rampage ARMY finalist", mark: "A" },
  {
    id: "og-too-sweet",
    name: "OG Too Sweet",
    role: "Rap Rampage ARMY finalist",
    mark: "OT",
  },
  {
    id: "dhopest-rankin",
    name: "Dhopest Rankin",
    role: "Rap Rampage ARMY finalist",
    mark: "DR",
  },
  {
    id: "1-king-komeh",
    name: "1 King Komeh",
    role: "Rap Rampage ARMY finalist",
    mark: "1K",
  },
] as const;

/**
 * Current season lineup for /vote.
 * Past champions and ARMY finalists are not this list.
 * Leave empty until Season 4 contestants are published.
 */
export type SeasonContestant = {
  id: string;
  name: string;
  role: string;
  image?: string;
  mark?: string;
  /** Opens the contribution step. Most votes stay free. */
  paid?: boolean;
};

export const seasonContestants: readonly SeasonContestant[] = [];

export const armyFeature = {
  before: "Ray Boy Blu features on the Rap Rampage ARMY tracks.",
  href: "/rap-rampage#seasons",
  label: "Meet the champions",
} as const;

export const studioTitle = "Music produced without the studio bill";

export const studioLead =
  "Young artists write, record and produce here, on monitors, a MIDI keyboard and production software, instead of paying for a session they cannot afford. A verse can leave this room as a finished record.";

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

export const studioPhotos = [
  {
    src: "/images/rap-rampage/studio-desk.jpg",
    alt: "Studio monitors, a screen and a MIDI keyboard in the Rap Rampage studio",
  },
  {
    src: "/images/rap-rampage/studio-room.jpg",
    alt: "The Rap Rampage studio room",
  },
  {
    src: "/images/rap-rampage/studio-booth.jpg",
    alt: "Recording desk and monitors in the Rap Rampage studio",
  },
  {
    src: "/images/rap-rampage/studio-keyboard.jpg",
    alt: "MIDI keyboard and studio monitors in the Rap Rampage studio",
  },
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
  "From the cypher battles to the crowd, this is Rap Rampage on the ground. The Rap Rampage Cypher takes the competition into the community, where MCs, hosts and fans come together on location.";

export const galleryPresenters = {
  names: "Ibrahim Bobson Dumbuya and Nyamakoro Marrah",
  role: "Pictured with the mics: Rap Rampage presenters Ibrahim Bobson Dumbuya and Nyamakoro Marrah.",
} as const;

export const cypherPhotos = [
  {
    src: "/images/rap-rampage/cypher-presenters.jpg",
    alt: "Rap Rampage presenters Ibrahim Bobson Dumbuya and Nyamakoro Marrah",
  },
  {
    src: "/images/rap-rampage/cypher-02.jpg",
    alt: "Rap Rampage cypher",
  },
  {
    src: "/images/rap-rampage/cypher-03.jpg",
    alt: "Rap Rampage cypher",
  },
  {
    src: "/images/rap-rampage/cypher-04.jpg",
    alt: "Rap Rampage cypher",
  },
  {
    src: "/images/rap-rampage/cypher-05.jpg",
    alt: "Rap Rampage cypher",
  },
  {
    src: "/images/rap-rampage/cypher-06.jpg",
    alt: "Rap Rampage cypher",
  },
  {
    src: "/images/rap-rampage/cypher-07.jpg",
    alt: "Rap Rampage cypher",
  },
  {
    src: "/images/rap-rampage/cypher-08.jpg",
    alt: "Rap Rampage cypher",
  },
] as const;

export const championPhotos = {
  "ray-boy-blu": [
    "/images/rap-rampage/ray-boy-blu-1.jpg",
    "/images/rap-rampage/ray-boy-blu-2.jpg",
    "/images/rap-rampage/ray-boy-blu-3.jpg",
    "/images/rap-rampage/ray-boy-blu-4.jpg",
  ],
  korvayah: [
    "/images/rap-rampage/korvayah-1.jpg",
    "/images/rap-rampage/korvayah-2.jpg",
    "/images/rap-rampage/korvayah-3.jpg",
  ],
  "spiff-apiff": [
    "/images/rap-rampage/spiff-apiff-1.jpg",
    "/images/rap-rampage/spiff-apiff-2.jpg",
  ],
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
