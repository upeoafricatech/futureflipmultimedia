import { expect, it } from "vitest";
import { countdown } from "./lobby";
it("keeps the live lobby clock readable through start time", () => {
  expect(countdown(3661000)).toBe("01:01:01");
  expect(countdown(100)).toBe("00:00:01");
  expect(countdown(-1000)).toBe("00:00:00");
});
