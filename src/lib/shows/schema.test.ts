import { it, expect } from "vitest";
import { defaults } from "./defaults";
import { publication, danceSchema, rapSchema } from "./schema";
it("publishes only the active schedule", () => {
  const page = structuredClone(defaults["dance-plus"]);
  const [season] = page.schedule.seasons;
  page.schedule.seasons.push({ ...season, label: "Archive" });
  expect(danceSchema.parse(publication(page)).schedule.seasons).toEqual([
    season,
  ]);
});
it("rejects reversed timeline dates and unsafe destinations", () => {
  const page = structuredClone(defaults["dance-plus"]);
  Object.assign(page.schedule.seasons[0].stages[0], {
    startsOn: "2027-01-02",
    endsOn: "2027-01-01",
  });
  expect(danceSchema.safeParse(page).success).toBe(false);
  for (const href of [
    "//bad.example",
    "javascript:alert(1)",
    "/\\bad.example",
  ]) {
    const rap = structuredClone(defaults["rap-rampage"]);
    rap.join.primary.href = href;
    expect(rapSchema.safeParse(rap).success).toBe(false);
  }
});
it("keeps pending champion media and names private", () => {
  const page = structuredClone(defaults["rap-rampage"]);
  const season = page.winners.seasons.at(-1)!;
  season.name = "Private";
  season.photos = page.winners.seasons[0].photos;
  const live = rapSchema.parse(publication(page)).winners.seasons.at(-1)!;
  expect(live.name).toBe(season.label);
  expect(live.photos).toEqual([]);
});
