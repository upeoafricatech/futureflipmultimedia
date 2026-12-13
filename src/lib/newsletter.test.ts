import { expect, it } from "vitest";
import { enquirySchema } from "@/features/content/schema";
import { normalizeEmail, filters, csvCell } from "./newsletter";
const form = {
  name: "Test",
  message: "A test message",
  topic: "General",
  contact: "+232 79 000 000",
  updatesOptIn: false,
};
it("accepts phone enquiries without putting numbers on the email list", () => {
  expect(enquirySchema.safeParse(form).success).toBe(true);
  expect(enquirySchema.safeParse({ ...form, updatesOptIn: true }).success).toBe(
    false,
  );
  expect(
    enquirySchema.safeParse({
      ...form,
      contact: "person@example.org",
      updatesOptIn: true,
    }).success,
  ).toBe(true);
  expect(
    enquirySchema.safeParse({ ...form, contact: "bad-email-12345678" }).success,
  ).toBe(false);
});
it("keeps source filters and exported email addresses safe", () => {
  expect(filters("abc", "partnership").origin).toBe("partnership");
  expect(filters("abc", "constructor").origin).toBe("");
  expect(csvCell("=test@example.org")).toBe("'=test@example.org");
  expect(normalizeEmail(" QA@EXAMPLE.ORG ")).toBe("qa@example.org");
});
