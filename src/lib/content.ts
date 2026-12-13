export const company = {
  name: "FutureFlip Multimedia",
  legalName: "FutureFlip Multimedia",
  domain: "https://www.futureflipmultimedia.com",
  email: "info@futureflipmultimedia.com",
  addressLine: "Blackhall Road, Freetown, Sierra Leone",
};
export const megaServices: { slugs: string[]; group: string }[] = [
  {group:"Production",slugs:["media-production","live-streaming","photography"]},
  {group:"Shows",slugs:["rap-rampage","dance-plus"]},
  {group:"Learning",slugs:["masterclass"]},
];
export type StackItem = { name: string; slug: string };
export type StackGroupId = "frontend" | "backend" | "design" | "marketing";
export type StackGroup = {
  id: StackGroupId;
  label: string;
  items: StackItem[];
};

export const stackGroups: StackGroup[] = [
  {
    id: "frontend",
    label: "Frontend",
    items: [
      { name: "React", slug: "react" },
      { name: "Next.js", slug: "nextdotjs" },
      { name: "TypeScript", slug: "typescript" },
      { name: "React Native", slug: "react" },
      { name: "Flutter", slug: "flutter" },
      { name: "Tailwind CSS", slug: "tailwindcss" },
      { name: "WordPress", slug: "wordpress" },
      { name: "Magento", slug: "magento" },
    ],
  },
  {
    id: "backend",
    label: "Backend",
    items: [
      { name: "Node.js", slug: "nodedotjs" },
      { name: "Python", slug: "python" },
      { name: "PostgreSQL", slug: "postgresql" },
      { name: "MongoDB", slug: "mongodb" },
      { name: "Docker", slug: "docker" },
    ],
  },
  {
    id: "design",
    label: "UI/UX",
    items: [
      { name: "Figma", slug: "figma" },
      { name: "Framer", slug: "framer" },
    ],
  },
  {
    id: "marketing",
    label: "Digital marketing",
    items: [
      { name: "Google Ads", slug: "googleads" },
      { name: "Meta", slug: "meta" },
      { name: "Google Analytics", slug: "googleanalytics" },
      { name: "Mailchimp", slug: "mailchimp" },
    ],
  },
];
export const techStack: StackItem[] = stackGroups.flatMap(
  (group) => group.items,
);
