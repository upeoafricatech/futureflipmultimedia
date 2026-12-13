import { z } from "zod";

export const enquiryTopics = [
  "General",
  "Masterclass",
  "Billing",
  "Rap Rampage",
  "Dance Plus",
  "Partnership",
  "Press",
  "Voting",
] as const;

export type EnquiryTopic = (typeof enquiryTopics)[number];

export type EnquiryReason = {
  id: EnquiryTopic;
  title: string;
  blurb: string;
  detailLabel?: string;
  detailPlaceholder?: string;
  detailRequired?: boolean;
};

export const enquiryReasons: EnquiryReason[] = [
  {
    id: "General",
    title: "General",
    blurb:
      "Studio questions, directions, or anything that does not fit a show desk.",
  },
  {
    id: "Masterclass",
    title: "Masterclass",
    blurb: "Seats, modules, notify me when registration opens.",
    detailLabel: "What do you want from the class?",
    detailPlaceholder: "Camera, editing, live streaming, or another module",
    detailRequired: true,
  },
  {
    id: "Billing",
    title: "Billing",
    blurb: "Payments, receipts, or a charge you do not recognise.",
    detailLabel: "Payment reference",
    detailPlaceholder: "Receipt number, Monime ref, or bank note",
    detailRequired: true,
  },
  {
    id: "Rap Rampage",
    title: "Rap Rampage",
    blurb: "Season questions, contestants, or show bookings.",
    detailLabel: "Season or contestant",
    detailPlaceholder: "Season 4, a name, or leave blank if unsure",
  },
  {
    id: "Dance Plus",
    title: "Dance Plus",
    blurb: "Competition status, dancers, or Awards Night.",
    detailLabel: "Season or dancer",
    detailPlaceholder: "A dancer name, round, or leave blank if unsure",
  },
  {
    id: "Partnership",
    title: "Partnership",
    blurb: "Sponsors, brands, and media partners.",
    detailLabel: "Organisation",
    detailPlaceholder: "Company or brand name",
    detailRequired: true,
  },
  {
    id: "Press",
    title: "Press",
    blurb: "Interviews, assets, and media requests.",
    detailLabel: "Outlet",
    detailPlaceholder: "Publication, show, or channel",
    detailRequired: true,
  },
  {
    id: "Voting",
    title: "Voting",
    blurb: "Vote access, account trouble, or round rules.",
    detailLabel: "Account email used to vote",
    detailPlaceholder: "The Google email on the vote",
  },
];

const phoneOrEmail = z
  .string()
  .trim()
  .min(5, "Enter a phone number or email.")
  .max(160, "That contact detail is too long.")
  .refine((value) => {
    if (z.email().safeParse(value).success) return true;
    if (!/^[+]?[0-9 ().-]+$/.test(value)) return false;
    const digits = value.replace(/\D/g, "");
    return digits.length >= 8 && digits.length <= 15;
  }, "Enter a phone number or email.");

export const enquirySchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Enter your name.")
      .max(80, "Use 80 characters or fewer."),
    contact: phoneOrEmail,
    topic: z.enum(enquiryTopics, { error: "Choose a reason." }),
    detail: z
      .string()
      .trim()
      .max(160, "Keep this under 160 characters.")
      .optional()
      .or(z.literal("")),
    message: z
      .string()
      .trim()
      .min(10, "Write at least a short message.")
      .max(2000, "Keep the message under 2,000 characters."),
    updatesOptIn: z.boolean(),
  })
  .superRefine((value, ctx) => {
    if (value.updatesOptIn && !z.email().safeParse(value.contact).success)
      ctx.addIssue({
        code: "custom",
        path: ["contact"],
        message: "Enter an email for updates or untick the updates box.",
      });
    const reason = enquiryReasons.find((item) => item.id === value.topic);
    if (!reason?.detailRequired) return;
    if (!value.detail || value.detail.length < 2) {
      ctx.addIssue({
        code: "custom",
        path: ["detail"],
        message: `Add ${reason.detailLabel?.toLowerCase() ?? "this detail"}.`,
      });
    }
  });

export type EnquiryInput = z.infer<typeof enquirySchema>;

export function isEnquiryTopic(
  value: string | undefined | null,
): value is EnquiryTopic {
  return Boolean(value && enquiryTopics.includes(value as EnquiryTopic));
}
