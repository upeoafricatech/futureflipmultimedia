import { describe, expect, it } from "vitest";
import { getPublicEnv } from "./env";

describe("getPublicEnv", () => {
  it("parses optional public env without throwing", () => {
    const env = getPublicEnv();
    expect(env).toBeTypeOf("object");
  });
});
