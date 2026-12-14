import { it, expect } from "vitest";
import { searchItems } from "./search-items";
const items = [
  {
    title: "Interview with José",
    type: "News",
    href: "/news/interview",
    keywords: "Rap Rampage",
  },
  { title: "Rap Rampage", type: "Show", href: "/rap-rampage" },
];
it("prioritises title matches and supports multiple terms", () => {
  expect(searchItems(items, "rap rampage")).toEqual([items[1], items[0]]);
  expect(searchItems(items, "JOSE rap")).toEqual([items[0]]);
  expect(searchItems(items, "dance")).toEqual([]);
  expect(searchItems(items, "!!")).toEqual([]);
});
