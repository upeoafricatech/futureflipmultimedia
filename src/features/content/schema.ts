import { z } from "zod";

export const enquiryTopics = [
  "General",
  "Rap Rampage",
  "Dance Plus",
  "Masterclass",
  "Partnership",
  "Press",
] as const;

export type EnquiryTopic = (typeof enquiryTopics)[number];

const phoneOrEmail = z
  .string()
  .trim()
  .min(5, "Enter a phone number or email.")
  .max(160, "That contact detail is too long.")
  .refine((value) => {
    if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return true;
    const digits = value.replace(/\D/g, "");
    return digits.length >= 8 && digits.length <= 15;
  }, "Enter a phone number or email.");

export const enquirySchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Enter your name.")
    .max(80, "Use 80 characters or fewer."),
  contact: phoneOrEmail,
  topic: z.enum(enquiryTopics, { error: "Choose a topic." }),
  message: z
    .string()
    .trim()
    .min(10, "Write at least a short message.")
    .max(2000, "Keep the message under 2,000 characters."),
  updatesOptIn: z.boolean(),
});

export type EnquiryInput = z.infer<typeof enquirySchema>;
