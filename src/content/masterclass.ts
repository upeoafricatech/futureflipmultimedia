export type MasterclassTopic = {
  slug: string;
  title: string;
  learn: string;
  gain: string;
};

/** Public curriculum from the source site. Sessions are published later. */
export const masterclassTopics: readonly MasterclassTopic[] = [
  {
    slug: "camera-basics",
    title: "Camera Basics",
    learn: "How a camera works, including settings, framing and composition.",
    gain: "You can set a camera, frame a shot and hold a composition.",
  },
  {
    slug: "photography",
    title: "Photography",
    learn: "Lighting, composition and storytelling through images that stand out.",
    gain: "You can light a picture and tell a story in a still image.",
  },
  {
    slug: "content-creation",
    title: "Content Creation",
    learn: "Plan, structure and produce content that connects with an audience.",
    gain: "You can plan a piece, structure it and produce it for an audience.",
  },
  {
    slug: "audio-and-video-editing",
    title: "Audio And Video Editing",
    learn: "Cut, polish and finish high-quality audio and video projects.",
    gain: "You can cut, polish and finish an audio or video project.",
  },
  {
    slug: "live-streaming",
    title: "Live Streaming",
    learn: "Go live smoothly and engage your audience in real time.",
    gain: "You can go live and stay with an audience while you are on.",
  },
  {
    slug: "broadcast-set-up",
    title: "Broadcast Set-Up",
    learn: "The equipment, connections and workflow of a professional broadcast.",
    gain: "You can follow the equipment, connections and workflow of a broadcast.",
  },
  {
    slug: "ai-powered-tools",
    title: "AI-Powered Tools",
    learn: "Modern AI tools that speed up production, editing and creative work.",
    gain: "You can use AI tools to move faster through production, editing and creative work.",
  },
] as const;

export function masterclassTopic(slug: string | undefined) {
  if (!slug) return undefined;
  return masterclassTopics.find((topic) => topic.slug === slug);
}

export function classFromNext(next: string) {
  const query = next.split("?")[1];
  if (!query) return undefined;
  return masterclassTopic(new URLSearchParams(query).get("class") ?? undefined);
}

/** After signup, the dashboard opens on this class. */
export function joinClassPath(slug: string) {
  const next = `/dashboard?class=${slug}`;
  return `/signup?next=${encodeURIComponent(next)}`;
}
