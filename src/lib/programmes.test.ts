import { expect, it } from "vitest";
import { classSchema, contestantSchema } from "./programmes";
const person = {
  show_slug: "rap-rampage",
  season_id: "20000000-0000-4000-8000-000000000001",
  stage_name: "Test",
  act_type: "Rapper",
  bio: "Test",
  photo_src: "/images/rap-rampage/hero-collage.png",
  photo_alt: "Test",
  video_url: "",
  consent: false,
  published: true,
  sort_order: 1,
};
it("requires consent, the right show category and a valid season", () => {
  expect(contestantSchema.safeParse(person).success).toBe(false);
  const ok = { ...person, consent: true };
  expect(contestantSchema.safeParse(ok).success).toBe(true);
  expect(
    contestantSchema.safeParse({ ...ok, show_slug: "dance-plus" }).success,
  ).toBe(false);
  expect(contestantSchema.safeParse({ ...ok, season_id: "" }).success).toBe(
    false,
  );
});
const session = {
  title: "Test",
  topic: "photography",
  summary: "Test",
  format: "recorded",
  session_url: "https://youtu.be/JliTptW6Sl0",
  fee: 0,
  currency: "SLE",
  instructions: "",
  capacity: null,
  status: "open",
  starts_at: null,
};
it("requires a YouTube recording, or a live room and time", () => {
  expect(classSchema.safeParse(session).success).toBe(true);
  for (const session_url of [
    "invalid",
    "https://youtube.com.example.org/watch?v=JliTptW6Sl0",
    "javascript:alert(1)",
  ])
    expect(classSchema.safeParse({ ...session, session_url }).success).toBe(
      false,
    );
  const live = {
    ...session,
    format: "live",
    session_url: "https://www.futureflipmultimedia.com/dashboard/classes",
  };
  expect(classSchema.safeParse(live).success).toBe(false);
  expect(
    classSchema.safeParse({ ...live, starts_at: "2026-01-01T14:00:00.000Z" })
      .success,
  ).toBe(true);
});
it("requires payment instructions, valid amounts and positive limits", () => {
  for (const fee of [-1, 1.002, 10])
    expect(classSchema.safeParse({ ...session, fee }).success).toBe(false);
  expect(
    classSchema.safeParse({ ...session, fee: 1.25, instructions: "Test" })
      .success,
  ).toBe(true);
  expect(classSchema.safeParse({ ...session, capacity: 0 }).success).toBe(
    false,
  );
});

it("preserves module order and validates titles and YouTube IDs", () => {
  const modules = [
    { title: "First", videoId: "JliTptW6Sl0" },
    { title: "Second", videoId: "p2S98wf2ZYE" },
  ];
  expect(classSchema.parse({ ...session, modules }).modules).toEqual(modules);
  expect(classSchema.parse(session).modules).toEqual([]);
  for (const change of [{ title: " " }, { videoId: "bad" }])
    expect(
      classSchema.safeParse({
        ...session,
        modules: [{ ...modules[0], ...change }],
      }).success,
    ).toBe(false);
});
