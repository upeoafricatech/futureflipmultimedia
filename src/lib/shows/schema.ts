import { z } from "zod";

export const slugSchema = z.enum(["rap-rampage", "dance-plus"]);
export type ShowSlug = z.infer<typeof slugSchema>;
const text = z.string().trim().min(1).max(3000);
const short = text.max(160);
const external = z.url({ protocol: /^https$/ }).max(1000);
const href = z.union([
  external,
  z
    .string()
    .max(500)
    .regex(/^\/(?!\/)[^\s\\]*$/),
]);
export const showImage = z
  .string()
  .max(1000)
  .refine((value) => {
    if (
      !/\.(jpe?g|webp|png|avif|gif)$/i.test(value) ||
      value.includes("..") ||
      value.includes("\\") ||
      value.includes("?")
    )
      return false;
    return (
      value.startsWith("/images/") ||
      (!!process.env.NEXT_PUBLIC_SUPABASE_URL && value.startsWith(process.env.NEXT_PUBLIC_SUPABASE_URL+"/storage/v1/object/public/public-media/"))
    );
  }, "Choose a project image or upload a supported photo");
const image = showImage;
const photo = z.object({ src: image, alt: text });
const story = z.object({ title: short, body: text, image, imageAlt: text });
const link = z.object({ label: short, href });
const hero = z.object({
  title: short,
  description: text,
  imageSrc: image,
  imageAlt: text,
  primaryLabel: short,
  secondaryLabel: short,
  seoDescription: text,
});
const about = z.object({ title: short, introduction: text, background: text });
const join = z.object({
  title: short,
  description: text,
  artworkSrc: image,
  primary: link,
  secondary: link,
});
const unique = (rows: { label: string }[]) =>
  new Set(rows.map((r) => r.label.toLowerCase())).size === rows.length;
const season = z.object({
  seasonId: z.uuid().optional(),
  label: short,
  pending: z.boolean(),
  name: short,
  season: short,
  bio: text,
  photos: z.array(photo).max(20),
  songs: z
    .array(z.object({ title: short, detail: z.string().max(500).default("") }))
    .max(50),
  songsNote: z.string().max(500).default(""),
  links: z.array(link).max(20),
});
export const rapSchema = z.object({
  hero: hero.extend({ youtube: external, audiomack: external }),
  about,
  impact: z.object({
    pull: text,
    support: text,
    facts: z
      .array(
        z.object({
          value: short,
          label: short,
          accent: z.boolean().default(false),
        }),
      )
      .min(1)
      .max(12),
    items: z.array(story).length(3),
    prize: text,
  }),
  achievements: z.object({
    title: text,
    description: text,
    studioTitle: short,
    studioLead: text,
    studioPhotos: z.array(photo).min(1).max(12),
    achievements: z.array(story).max(24),
  }),
  winners: z.object({
    title: short,
    description: text,
    vote: link,
    seasons: z
      .array(season)
      .min(1)
      .max(60)
      .refine(unique, "Use a distinct label for each season"),
  }),
  army: z.object({
    title: short,
    description: text,
    releases: z
      .array(
        z.object({
          platform: z.enum(["YouTube", "Audiomack", "TikTok", "Facebook"]),
          title: short,
          href: external,
          cta: short,
        }),
      )
      .max(40),
    members: z
      .array(
        z.object({
          name: short,
          role: short,
          mark: z.string().max(6),
          image: image.or(z.literal("")).default(""),
        }),
      )
      .max(80),
    feature: link.extend({ before: text }),
  }),
  gallery: z.object({
    title: short,
    description: text,
    photos: z.array(photo).min(1).max(100),
  }),
  watch: z.object({
    title: short,
    description: text,
    videos: z
      .array(
        z.object({
          title: short,
          videoId: z
            .string()
            .regex(/^[\w-]{11}$/, "Enter the 11-character YouTube video ID"),
        }),
      )
      .max(40),
  }),
  join,
});
const date = z.iso.date().or(z.literal("")).default("");
const stage = z
  .object({
    title: short,
    when: short,
    detail: text,
    startsOn: date,
    endsOn: date,
  })
  .refine(
    (s) => !!s.startsOn === !!s.endsOn && s.startsOn <= s.endsOn,
    "Enter both dates in order or leave both blank",
  );
export const danceSchema = z.object({
  hero,
  about,
  schedule: z.object({
    seasons: z
      .array(
        z.object({
          seasonId: z.uuid().optional(),
          label: short,
          description: text,
          prizeLabel: short,
          prizeAmount: short,
          prizeNote: text,
          stages: z.array(stage).min(1).max(50),
          contestantsTitle: short,
        }),
      )
      .min(1)
      .max(40)
      .refine(unique, "Use a distinct label for each season"),
  }),
  follow: z.object({
    title: short,
    description: text,
    watch: link,
    youtube: external,
    facebook: external,
    tiktok: external,
  }),
  join,
});
export const schemas = { "rap-rampage": rapSchema, "dance-plus": danceSchema };
export type RapPage = z.infer<typeof rapSchema>;
export type DancePage = z.infer<typeof danceSchema>;

// Publish only the selected dance season.
// Never send unpublished winner details to a browser, even in the RSC payload.
export function publication(doc: RapPage | DancePage) {
  if ("schedule" in doc) {
    const [active] = doc.schedule.seasons;
    return {
      ...doc,
      schedule: {
        seasons: [active],
      },
    };
  }
  return {
    ...doc,
    winners: {
      ...doc.winners,
      seasons: doc.winners.seasons.map((s) =>
        s.pending
          ? {
              ...s,
              name: s.label,
              photos: [],
              songs: [],
              songsNote: "",
              links: [],
            }
          : s,
      ),
    },
  };
}
