import { expect, it } from "vitest";
import { memberName } from "./member-name";
it("prefers an edited profile and falls back to signup or provider names", () => {
  expect(memberName(" Abdul  Kamara ", { first_name: "Other" })).toBe(
    "Abdul Kamara",
  );
  expect(memberName(null, { first_name: "Abdul" })).toBe("Abdul");
  expect(memberName("", { given_name: "Abdul" })).toBe("Abdul");
});
it("never guesses a member name from email or invalid metadata", () => {
  expect(
    memberName("member@example.org", {
      name: [],
      full_name: "member@example.org",
    }),
  ).toBeNull();
  expect(memberName(null, null)).toBeNull();
});
