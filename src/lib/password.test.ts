import { describe, expect, it } from "vitest";
import { checkPassword, isPasswordAcceptable } from "./password";

describe("checkPassword", () => {
  it("marks short passwords as weak", () => {
    expect(checkPassword("Ab1!").strength).toBe("weak");
    expect(isPasswordAcceptable("Ab1!")).toBe(false);
  });

  it("accepts a strong password", () => {
    const result = checkPassword("FutureFlip2026!");
    expect(result.strength).toBe("strong");
    expect(isPasswordAcceptable("FutureFlip2026!")).toBe(true);
  });
});
