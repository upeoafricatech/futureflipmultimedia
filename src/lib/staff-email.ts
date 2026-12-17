import { z } from "zod";

export const STAFF_DOMAINS = [
  "futureflipmultimedia.com",
  "averissystems.com",
  "upeoafricatechnologies.co.ke",
  "altruistechluminarycenter.org",
];

export function isStaffEmail(value: unknown) {
  const parsed = z.string().trim().email().max(254).safeParse(value);
  return (
    parsed.success &&
    STAFF_DOMAINS.includes(parsed.data.toLowerCase().split("@")[1])
  );
}
