import { describe, expect, it } from "vitest";
import { isStaffEmail, STAFF_DOMAINS } from "./staff-email";
describe("console email eligibility", () => {
  it.each(STAFF_DOMAINS)("accepts exact addresses at %s", domain => {
    expect(isStaffEmail(" Staff@" + domain.toUpperCase() + " ")).toBe(true);
  });
  it.each(["x@gmail.com","x@sub.averissystems.com","x@futureflipmultimedia.com.example.org","x@upeoafricatechnologies.co.ke@evil.test","@futureflipmultimedia.com",null])("rejects %s", value => {
    expect(isStaffEmail(value)).toBe(false);
  });
});
