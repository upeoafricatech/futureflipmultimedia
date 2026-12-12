export type NewsStory = {
  slug: string;
  topic: "Rap Rampage" | "Dance Plus" | "Masterclass";
  title: string;
  summary: string;
  cover: { src: string; alt: string; caption?: string };
  sections: readonly {
    id: string;
    title: string;
    paragraphs: readonly string[];
  }[];
  link: { href: string; label: string };
};

/** Evergreen editorial stories drawn from the existing public show and course material. */
export const newsStories = [
  {
    slug: "how-rap-rampage-gives-young-artists-a-stage",
    topic: "Rap Rampage",
    title: "How Rap Rampage gives young artists a stage",
    summary:
      "From the cypher to the recording studio, see how the show helps young artists in Sierra Leone get their voices heard.",
    cover: {
      src: "/images/rap-rampage/cypher-02.jpg",
      alt: "A crowd gathered outdoors at a Rap Rampage cypher",
      caption: "Fans gather for a Rap Rampage cypher.",
    },
    sections: [
      {
        id: "the-cypher",
        title: "Where it starts",
        paragraphs: [
          "Rap Rampage launched in 2022 as a stage for young rappers in Sierra Leone. The competition gives artists an audience for their music and uses that stage to confront drug abuse.",
          "The cypher brings artists and listeners together in the same space. Rappers get to perform in front of a crowd, and fans get to hear voices they might never come across on a playlist.",
        ],
      },
      {
        id: "inside-the-studio",
        title: "Inside the recording studio",
        paragraphs: [
          "A performance can get an artist heard. The recording studio gives them a place to develop that work into a recording. It also introduces young creatives to the technical skills behind music production.",
          "Rap Rampage ARMY carries that work beyond the competition. The collective has released music including All Game Final and 7 Kings.",
        ],
      },
      {
        id: "where-to-watch",
        title: "Where to watch",
        paragraphs: [
          "Rap Rampage airs on Slik TV and Epic Radio in Freetown. You can also follow the show on YouTube, Facebook and TikTok. The Watch page brings together videos from the Rap Rampage channel.",
        ],
      },
    ],
    link: { href: "/watch", label: "Watch Rap Rampage" },
  },
  {
    slug: "meet-the-first-three-rap-rampage-champions",
    topic: "Rap Rampage",
    title: "Meet the first three Rap Rampage champions",
    summary:
      "Ray Boy Blu, Korvayah and Spiff Apiff each took the title. Here’s where to discover their music and revisit their seasons.",
    cover: {
      src: "/images/rap-rampage/spiff-apiff-1.jpg",
      alt: "Spiff Apiff under a pink umbrella",
      caption: "Spiff Apiff, the Season 3 champion.",
    },
    sections: [
      {
        id: "ray-boy-blu",
        title: "Ray Boy Blu",
        paragraphs: [
          "Ray Boy Blu was the first Rap Rampage champion. You can hear him alongside fellow champion Korvayah on Hog Don Born, or find more of his work through the links on the Champions page.",
        ],
      },
      {
        id: "korvayah",
        title: "Korvayah",
        paragraphs: [
          "Korvayah took the Season 2 title. His collaboration with Ray Boy Blu is one way to hear how two artists from different seasons sound together outside the competition.",
        ],
      },
      {
        id: "spiff-apiff",
        title: "Spiff Apiff",
        paragraphs: [
          "Spiff Apiff became the champion of Rap Rampage 3.0. His profile appears alongside the earlier winners on the Champions page, where you can browse their photos, releases and official links.",
        ],
      },
    ],
    link: { href: "/rap-rampage#seasons", label: "Explore the champions" },
  },
  {
    slug: "what-you-learn-in-the-skills-advantage-masterclass",
    topic: "Masterclass",
    title: "What you’ll learn in The Skills Advantage Masterclass",
    summary:
      "Explore the training topics, from camera basics and editing to running a live broadcast.",
    cover: {
      src: "/images/rap-rampage/studio-desk.jpg",
      alt: "An audio production workstation with speakers and monitors",
      caption: "An audio workstation in the Rap Rampage studio.",
    },
    sections: [
      {
        id: "behind-the-camera",
        title: "Behind the camera",
        paragraphs: [
          "Camera Basics covers settings, framing and composition. Photography builds on those skills with lighting and visual storytelling. Content Creation focuses on planning a piece and shaping it for an audience.",
        ],
      },
      {
        id: "edit-and-broadcast",
        title: "Edit, finish and broadcast",
        paragraphs: [
          "Audio and Video Editing covers cutting and finishing a project. Live Streaming and Broadcast Set-Up move into the equipment, connections and workflow needed to go live. The AI Tools topic looks at ways to speed up production and editing.",
        ],
      },
      {
        id: "choose-a-topic",
        title: "Choose a topic",
        paragraphs: [
          "The Masterclass page lists each topic and what it covers. Session dates and fees are to be announced.",
        ],
      },
    ],
    link: { href: "/masterclass", label: "Browse the training topics" },
  },
  {
    slug: "what-dance-plus-is-building-for-dancers",
    topic: "Dance Plus",
    title: "What Dance Plus is building for dancers",
    summary:
      "A closer look at the competition, how it supports emerging dancers and where to follow updates.",
    cover: {
      src: "/images/heroes/home.jpg",
      alt: "Abstract navy and plum artwork",
    },
    sections: [
      {
        id: "a-stage-for-dancers",
        title: "A stage for dancers and teams",
        paragraphs: [
          "Dance Plus is a dance reality competition in Sierra Leone. It is designed to discover and showcase dancers and teams, with a focus on choreography, teamwork and live performance.",
        ],
      },
      {
        id: "behind-the-performance",
        title: "Behind the performance",
        paragraphs: [
          "Putting a routine on stage takes people on both sides of the camera. Dance Plus is designed to create opportunities for choreographers, producers, videographers and technical crews as well as the dancers competing.",
        ],
      },
      {
        id: "follow-the-show",
        title: "Follow the show",
        paragraphs: [
          "The Dance Plus page brings together the competition format and timeline. Look there for updates, and use the contestants page for profiles and performances as they are published.",
        ],
      },
    ],
    link: { href: "/dance-plus", label: "Explore Dance Plus" },
  },
] as const satisfies readonly [NewsStory, ...NewsStory[]];

export function newsStory(slug: string): NewsStory | undefined {
  return newsStories.find((story) => story.slug === slug);
}

export function newsReadingTime(story: NewsStory) {
  const words = [
    story.summary,
    ...story.sections.flatMap(({ title, paragraphs }) => [
      title,
      ...paragraphs,
    ]),
  ]
    .join(" ")
    .split(/\s+/).length;
  return Math.ceil(words / 200);
}
