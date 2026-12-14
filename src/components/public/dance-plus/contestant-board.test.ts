import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { it, expect, vi } from "vitest";
import { ContestantBoard } from "./contestant-board";
import NotFound from "@/app/not-found";
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn() }) }));

const empty = { title: "Meet the contestants", contestants: [] };
it("keeps the Dance Plus anchor and offers a follow link without inventing contestants", () => {
  const page = renderToStaticMarkup(createElement(ContestantBoard, empty));
  expect(page).toContain('id="contestants"');
  expect(page).toContain('href="#reach"');
  expect(page).toContain("to be announced");
  expect(page).not.toContain("<details");
});
it("links an announced round even when there are no published profiles", () => {
  const page = renderToStaticMarkup(
    createElement(ContestantBoard, { ...empty, roundId: "active" }),
  );
  expect(page).toContain('href="/vote/active"');
  expect(page).not.toContain("to be announced");
});
it("offers a retry when the lineup request failed", () => {
  const page = renderToStaticMarkup(
    createElement(ContestantBoard, { ...empty, unavailable: true }),
  );
  expect(page).toContain("Refresh lineup");
  expect(page).not.toContain("to be announced");
});
it("shows the published profile instead of the empty state", () => {
  const page = renderToStaticMarkup(
    createElement(ContestantBoard, {
      ...empty,
      contestants: [
        {
          slug: "test",
          stageName: "Test team",
          photoSrc: "/images/dance-plus/hero-collage.png",
          photoAlt: "Team",
          bio: "Profile",
        },
      ],
    }),
  );
  expect(page).toContain("Test team");
  expect(page).not.toContain("to be announced");
});
it("offers routes home and to search from a missing page", () => {
  const page = renderToStaticMarkup(createElement(NotFound));
  expect(page).toContain("Page not found");
  expect(page).toContain('href="/"');
  expect(page).toContain('href="/search"');
});
