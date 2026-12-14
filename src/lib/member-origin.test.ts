import { expect, it, vi } from "vitest";
import { memberOrigin } from "./member-origin";

const request = vi.hoisted(() => ({ host: "" }));
vi.mock("next/headers", () => ({
  headers: async () => new Headers({ host: request.host }),
}));
vi.mock("./env", () => ({
  accountOrigin: () => "https://account.futureflipmultimedia.com",
}));

it("returns the www callback only on the trusted main origin", async () => {
  request.host = "www.futureflipmultimedia.com";
  expect(await memberOrigin()).toBe("https://www.futureflipmultimedia.com");
  for (const host of [
    "account.futureflipmultimedia.com",
    "www.futureflipmultimedia.com.example.org",
    "unknown.example.org",
  ]) {
    request.host = host;
    expect(await memberOrigin()).toBe(
      "https://account.futureflipmultimedia.com",
    );
  }
});
