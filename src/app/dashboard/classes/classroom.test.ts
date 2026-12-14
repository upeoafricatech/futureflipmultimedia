import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { it, expect, vi, afterEach } from "vitest";
import { courseList } from "@/lib/learning";
import { Classroom } from "./classroom";
vi.mock("./actions", () => ({ saveProgress: vi.fn() }));
afterEach(() => {
  vi.unstubAllGlobals();
});
it("renders a locked outline, then one inline resume action and the completed lesson", () => {
  vi.stubGlobal("React", React);
  const version = "40000000-0000-4000-8000-000000000003";
  const first = {
    id: version,
    title: "Course",
    version,
    section: "",
    notes: null,
    objective: null,
    captions: null,
    required: true,
    seconds: 15,
    completed: null,
    updated: "2026-12-14T00:00:00+00:00",
    videoId: "JliTptW6Sl0",
  };
  const course = courseList.parse(
    process.env.FUTUREFLIP_TEST_SYLLABUS
      ? JSON.parse(process.env.FUTUREFLIP_TEST_SYLLABUS)
      : [
          {
            id: version,
            teacher: "",
            level: "",
            cover: "",
            alt: "",
            outcomes: "",
            prerequisites: "",
            earned: null,
            past: [],
            lessons: [
              first,
              {
                ...first,
                id: "40000000-0000-4000-8000-000000000004",
                title: "First",
                completed: first.updated,
              },
            ],
          },
        ],
  )[0];
  const view = renderToStaticMarkup(React.createElement(Classroom, { course }));
  expect(view).toContain("Resume at 0:15");
  expect(view).toContain('aria-valuenow="50"');
  expect(view).toContain("line-through");
  expect(view).not.toContain("<iframe");
  const locked = renderToStaticMarkup(
    React.createElement(Classroom, {
      course: {
        ...course,
        lessons: course.lessons.map((l) => ({
          ...l,
          videoId: null,
          notes: null,
        })),
      },
    }),
  );
  expect(locked).toContain("Course outline");
  expect(locked).not.toContain("Mark complete");
  expect(locked).not.toContain("?session=");
});
