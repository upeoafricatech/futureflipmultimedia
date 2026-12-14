import { z } from "zod";

export const interests = [
  "Rap Rampage",
  "Dance Plus",
  "Masterclasses",
  "Live events",
] as const;
export const interestList = z
  .array(z.enum(interests))
  .max(interests.length)
  .transform((items) => [...new Set(items)]);
export const details = z.object({
  full_name: z
    .string()
    .trim()
    .min(2, "Enter your full name.")
    .max(80)
    .regex(/^[^@\p{Cc}]+$/u, "Enter a name, not an email address.")
    .transform((name) => name.replace(/\s+/g, " ")),
  phone: z
    .string()
    .trim()
    .max(28)
    .refine(
      (value) =>
        !value ||
        (/^\+?[\d ()-]+$/.test(value) &&
          /^\d{7,15}$/.test(value.replace(/\D/g, ""))),
      "Enter a phone number with 7 to 15 digits.",
    )
    .transform((value) => value || null),
  district: z
    .string()
    .trim()
    .max(80)
    .regex(/^[^\p{Cc}]*$/u, "Enter a valid district.")
    .transform((value) => value || null),
});
export type DeviceSession = {
  id: string;
  label: string;
  current: boolean;
  last: string;
};
export type ProfileData = {
  name: string;
  email: string;
  phone: string;
  district: string;
  photo: string | null;
  interests: string[];
  sessions: DeviceSession[] | null;
  subscribed: boolean | null;
};
export type Result = { ok: boolean; message: string };
export const avatarSize = 256;
export const maxPhotoBytes = 5 * 1024 * 1024;
