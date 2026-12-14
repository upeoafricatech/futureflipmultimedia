import { describe, it, expect } from "vitest";
import { clock, progress, lessonVideo, type Episode } from "./learning";
import { classSchema } from "./programmes";
const id = "JliTptW6Sl0";
describe("learning", () => {
  it("extracts only the video identifier", () => {
    for (const url of [
      "https://youtu.be/" + id + "?x=1",
      "https://www.youtube.com/shorts/" + id,
      "https://youtube.com/watch?v=" + id,
      '<iframe allowfullscreen src="https://www.youtube-nocookie.com/embed/' +
        id +
        '?rel=0"></iframe>',
    ])
      expect(lessonVideo(url)).toBe(id);
    for (const url of [
      "https://youtube.com.example.org/watch?v=" + id,
      "https://vimeo.com/" + id,
      '<iframe src="https://youtu.be/' + id + '"></iframe><script></script>',
      "javascript:alert(1)",
      "https://youtu.be/abc",
    ])
      expect(lessonVideo(url)).toBe("");
  });
  it("validates a wizard submission and prevents duplicate recordings", () => {
    const course = {
      title: "QA",
      topic: "photography",
      format: "recorded",
      status: "open",
      summary: "QA",
      starts_at: null,
      fee: 0,
      capacity: null,
      currency: "SLE",
      session_url: "https://youtu.be/" + id,
      instructions: "",
      course_details: { intro: { title: "Intro", objective: "Test" } },
    };
    expect(classSchema.safeParse(course).success).toBe(true);
    expect(
      classSchema.safeParse({
        ...course,
        modules: [{ title: "Second", videoId: id }],
      }).success,
    ).toBe(false);
  });
  it("resumes latest unfinished lesson and counts only requirements", () => {
    const episode = (
      required: boolean,
      updated: string | null,
      completed: string | null = null,
    ): Episode => ({
      required,
      completed,
      updated,
      version: id,
      id,
      title: id,
      videoId: id,
      section: "",
      notes: null,
      objective: null,
      captions: null,
      seconds: 0,
    });
    const date = "2026-12-14T00:00:00Z";
    const lessons = [
      episode(true, date, date),
      episode(true, null),
      episode(true, date),
      episode(false, null),
    ];
    expect(progress({ lessons, earned: null })).toMatchObject({
      done: 1,
      total: 3,
      percent: 33,
      next: lessons[2],
      remaining: lessons.slice(1),
    });
    expect(progress({ lessons: [], earned: null }).percent).toBe(0);
    expect(
      progress({ lessons: [lessons[0], lessons[3]], earned: date }).percent,
    ).toBe(100);
    expect(clock(125)).toBe("2:05");
  });
});
