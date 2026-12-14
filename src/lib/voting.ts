import { z } from "zod";
import { slugSchema, showImage } from "./shows/schema";
export const shows = {
  "rap-rampage": "Rap Rampage",
  "dance-plus": "Dance Plus",
};
export const methods = ["Orange Money", "Afrimoney", "Cash"] as const;
const time = z.iso.datetime({ offset: true });
const id = z.uuid();
export const roundInput = z
  .object({
    p_id: id.nullable(),
    p_revision: z.int().nonnegative(),
    p_title: z.string().trim().min(1).max(120),
    p_show: slugSchema,
    p_season: id,
    p_opens: time,
    p_closes: time,
    p_publish: z.boolean(),
    p_fee: z.number().min(0).max(9999999999.99).multipleOf(0.01),
    p_currency: z.string().regex(/^[A-Z]{3}$/),
    p_instructions: z.string().trim().max(1200),
    p_choices: z.array(id).min(2, "Select at least two contestants.").max(150),
  })
  .refine(
    (v) => Date.parse(v.p_closes) > Date.parse(v.p_opens),
    "Closing time must follow opening time.",
  )
  .refine(
    (v) => new Set(v.p_choices).size === v.p_choices.length,
    "Choose distinct contestants.",
  )
  .refine(
    (v) => !!v.p_fee === !!v.p_instructions,
    "Add payment instructions for paid voting only.",
  );
export const ballotInput = z
  .object({
    p_round: id,
    p_contestant: id,
    p_revision: z.int().positive(),
    p_method: z.enum(methods).nullable(),
    p_reference: z.string().trim().min(3).max(100).nullable(),
  })
  .refine(
    (v) => !!v.p_method === !!v.p_reference,
    "Check the payment method and reference.",
  );
export const boardSchema = z.array(
  z.object({
    id,
    show_slug: slugSchema,
    season_id: id,
    season_label: z.string(),
    title: z.string(),
    opens_at: time,
    closes_at: time,
    fee: z.number(),
    currency: z.string(),
    instructions: z.string(),
    published: z.boolean(),
    show_results: z.boolean(),
    revision: z.number(),
    choices: z.array(
      z.object({
        id,
        name: z.string(),
        photo: showImage.nullable(),
        alt: z.string().nullable(),
        act: z.string(),
        total: z.number().nullable(),
      }),
    ),
  }),
);
export type Round = z.infer<typeof boardSchema>[number];
export type Ballot = {
  id: string;
  round_id: string;
  contestant_id: string;
  voter_id: string;
  created_at: string;
  status: "pending" | "counted" | "rejected" | "refunded" | "unfulfilled";
  method: string | null;
  reference: string | null;
  reviewed_at: string | null;
  reviewed_by: string | null;
};
export function phase(
  r: Pick<Round, "published" | "opens_at" | "closes_at" | "show_results">,
  now = Date.now(),
) {
  if (!r.published) return "Draft";
  if (r.show_results) return "Results";
  if (now < Date.parse(r.opens_at)) return "Scheduled";
  return now < Date.parse(r.closes_at) ? "Open" : "Closed";
}
export function standings(choices: Round["choices"]) {
  const total = choices.reduce((n, c) => n + (c.total ?? 0), 0);
  const ranked = [...choices].sort((a, b) => (b.total ?? 0) - (a.total ?? 0));
  const leaders = total
    ? ranked.filter((c) => c.total === ranked[0].total)
    : [];
  return { total, ranked, leaders };
}
