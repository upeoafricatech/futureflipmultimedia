import { describe, it, expect } from "vitest";
import { phase, standings, roundInput, ballotInput } from "./voting";
const a = "30000000-0000-4000-8000-000000000003";
const b = "30000000-0000-4000-8000-000000000004";
const round = {
  p_id: null,
  p_revision: 0,
  p_title: "Test",
  p_show: "rap-rampage",
  p_season: a,
  p_opens: "2026-12-13T00:00:00Z",
  p_closes: "2026-12-14T00:00:00Z",
  p_publish: true,
  p_fee: 0,
  p_currency: "SLE",
  p_instructions: "",
  p_choices: [a, b],
};
describe("Voting", () => {
  it("includes opening but excludes closing", () => {
    const r = {
      published: true,
      show_results: false,
      opens_at: round.p_opens,
      closes_at: round.p_closes,
    };
    expect(phase(r, Date.parse(r.opens_at) - 1)).toBe("Scheduled");
    expect(phase(r, Date.parse(r.opens_at))).toBe("Open");
    expect(phase(r, Date.parse(r.closes_at))).toBe("Closed");
    expect(phase({ ...r, published: false })).toBe("Draft");
  });
  it("validates a distinct lineup and a positive window", () => {
    expect(roundInput.safeParse(round).success).toBe(true);
    for (const patch of [
      { p_choices: [a] },
      { p_choices: [b, b] },
      { p_closes: round.p_opens },
      { p_fee: -1 },
      { p_fee: 1 },
      { p_currency: "" },
      { p_show: "other" },
    ])
      expect(roundInput.safeParse({ ...round, ...patch }).success).toBe(false);
    expect(
      roundInput.safeParse({
        ...round,
        p_show: "dance-plus",
        p_fee: 1.25,
        p_instructions: "QA",
      }).success,
    ).toBe(true);
  });
  it("requires a matching method and reference", () => {
    const choice = {
      p_round: a,
      p_contestant: b,
      p_revision: 1,
      p_method: null,
      p_reference: null,
    };
    expect(ballotInput.safeParse(choice).success).toBe(true);
    expect(ballotInput.safeParse({ ...choice, p_method: "Cash" }).success).toBe(
      false,
    );
    expect(
      ballotInput.safeParse({
        ...choice,
        p_method: "Cash",
        p_reference: "QA111",
      }).success,
    ).toBe(true);
  });
  it("handles tied, zero and hidden results", () => {
    const tally = (...votes: (number | null)[]) =>
      standings(
        votes.map((total, i) => ({
          id: String(i),
          name: String(i),
          act: "Team",
          photo: null,
          alt: null,
          total,
        })),
      );
    expect(tally(null, null).leaders).toHaveLength(0);
    expect(tally(0, 0).leaders).toHaveLength(0);
    expect(tally(1, 3, 3).leaders).toHaveLength(2);
    expect(tally(1, 3, 3).total).toBe(7);
  });
});
