import { expect, it } from "vitest";
import { safeNextPath } from "./return-path";
import { adminJson, limitedBody } from "./request-body";

it.each([
  "//other.invalid",
  "/\\other.invalid",
  "/%2fother.invalid",
  "/%252fhost",
  "/console/../login",
  "/\t/host",
  "/login?again",
  "/a/%2e%2e/b",
])("rejects unsafe return path %s", (path) => {
  expect(safeNextPath(path)).toBe("/dashboard");
});
it("keeps the checkout destination", () => {
  const path = "/dashboard/tickets?event=example&tier=123";
  expect(safeNextPath(path)).toBe(path);
});
function post(body: string, type = "application/json") {
  return new Request("https://example.invalid", {
    method: "POST",
    headers: { "content-type": type },
    body,
  });
}
it("bounds streamed bytes before parsing", async () => {
  expect(await limitedBody(post("12345"), 4)).toBeNull();
  expect((await limitedBody(post("1234"), 4))?.toString()).toBe("1234");
});
it("only accepts bounded JSON requests", async () => {
  expect(await adminJson(post("{}", "text/plain"))).toBeNull();
  expect(await adminJson(post("{"))).toBeNull();
  expect(await adminJson(post(JSON.stringify("a".repeat(65536))))).toBeNull();
  expect(await adminJson(post('{"id":1}'))).toEqual({ id: 1 });
});
