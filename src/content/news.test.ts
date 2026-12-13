import { it, expect } from "vitest";
import { validNewsLink, newsCard } from "./news";

it("keeps article buttons within the public site", () => {
  expect(validNewsLink("/rap-rampage#seasons")).toBe(true);
  for (const href of [
    "//other.example",
    "/\\other.example",
    "javascript:void(0)",
    "https://other.example",
    "/\n/other.example",
  ]) {
    expect(validNewsLink(href)).toBe(false);
  }
});

it("preserves existing editorial images, summaries and custom categories", () => {
  const card = newsCard({
    id: "story",
    slug: "story",
    title: "Story",
    excerpt: "Summary",
    cover_path: "/images/rap-rampage/cypher-02.jpg",
    cover_alt: "Outdoor cypher",
    category: "Results",
    tags: [],
    published_at: null,
    updated_at: "",
    reading_minutes: 2,
    featured: true,
    author_name: null,
  });
  expect(card).toMatchObject({
    topic: "Results",
    summary: "Summary",
    minutes: 2,
    cover: { src: "/images/rap-rampage/cypher-02.jpg", alt: "Outdoor cypher" },
  });
});
