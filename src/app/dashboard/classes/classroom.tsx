"use client";
import { FileList } from "./resources";
import type { Material } from "@/lib/class-materials";
import Link from "next/link";
import { useState } from "react";
import {
  CircleCheck,
  Play,
  LockKeyhole,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { progress, learningLink, clock, type Course } from "@/lib/learning";
import { PlayerPane } from "./player";

export function Meter({ course }: { course: Course }) {
  const { done, total, percent } = progress(course);
  if (!total) return null;
  return (
    <div className="space-y-2 text-sm">
      <div className="flex justify-between gap-2">
        <span>
          {done} of {total} required complete
        </span>
        <strong className={percent === 100 ? "text-success" : "text-brand-600"}>
          {percent}%
        </strong>
      </div>
      <div
        className="h-2 overflow-hidden rounded-pill bg-surface-3"
        role="progressbar"
        aria-label="Course progress"
        aria-valuenow={percent}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className={
            "h-full rounded-pill motion-safe:transition-all " +
            (percent === 100 ? "bg-success" : "bg-brand-500")
          }
          style={{ width: percent + "%" }}
        />
      </div>
    </div>
  );
}

export function Classroom({
  course,
  selected,
  files = [],
}: {
  course: Course;
  selected?: string;
  files?: Material[];
}) {
  const [expanded, toggle] = useState(true);
  const [filter, setFilter] = useState("All");
  const { lessons, id } = course;
  const { next, remaining } = progress(course);
  // Keep the current lesson mounted when saving progress changes the suggested next lesson.
  const [initialLesson] = useState(next?.id);
  const current =
    lessons.find((l) => l.id === (selected ?? initialLesson)) ?? next;
  if (!current) return null;
  const downloads = files.filter(
    (f) => !f.version || f.version === current.version,
  );
  const index = lessons.indexOf(current);
  const playable = !!current.videoId;
  const rows = lessons.filter(
    (l) => filter === "All" || (filter === "Completed") === !!l.completed,
  );
  const link = (i: number) =>
    lessons[i] ? learningLink(id, lessons[i].id) : undefined;
  const after =
    lessons.slice(index + 1).find((l) => !l.completed) ??
    remaining.find((l) => l !== current);
  return (
    <div
      className={
        playable
          ? "grid min-w-0 items-start gap-6 xl:grid-cols-[minmax(0,1fr)_21rem]"
          : ""
      }
    >
      {playable && (
        <div className="min-w-0 space-y-4 break-words">
          {selected && selected !== current.id && (
            <p role="status">
              This lesson has changed. Showing the next available lesson.
            </p>
          )}
          <div>
            <p className="text-sm font-semibold text-brand-600">
              Lesson {index + 1} of {lessons.length}
              {current.section && " · " + current.section}
            </p>
            <h2 className="mt-1 text-2xl font-semibold">{current.title}</h2>
            {current.objective && (
              <p className="mt-1 text-body">{current.objective}</p>
            )}
          </div>
          <PlayerPane
            key={current.version}
            classId={id}
            lesson={current}
            nextTitle={after?.title}
            moduleDone={
              !!current.section &&
              lessons.every(
                (l) =>
                  l.section !== current.section ||
                  l === current ||
                  !!l.completed,
              )
            }
            next={after ? learningLink(id, after.id) : undefined}
          />
          {downloads.length > 0 && (
            <section className="space-y-3">
              <h3 className="text-lg font-semibold">Lesson resources</h3>
              <FileList course={id} files={downloads} />
            </section>
          )}
          <nav
            aria-label="Lesson navigation"
            className="flex justify-between gap-3 border-t border-line pt-3 text-sm font-semibold text-brand-600"
          >
            {index > 0 && (
              <Link
                className="flex min-h-11 items-center"
                href={link(index - 1)!}
              >
                <ChevronLeft size={17} />
                Previous lesson
              </Link>
            )}
            {link(index + 1) && (
              <Link
                className="ml-auto flex min-h-11 items-center"
                href={link(index + 1)!}
              >
                Next lesson
                <ChevronRight size={17} />
              </Link>
            )}
          </nav>
        </div>
      )}
      <section className="min-w-0 overflow-hidden rounded-media border border-line bg-paper">
        <div className="space-y-4 p-5">
          <h2 className="flex items-center justify-between text-lg font-semibold">
            Course outline
            <button
              type="button"
              onClick={() => toggle(!expanded)}
              aria-expanded={expanded}
              aria-controls="syllabus"
              className="min-h-11 text-sm text-brand-600 xl:hidden"
            >
              {expanded ? "Hide" : "Show"}
            </button>
          </h2>
          {playable && (
            <>
              <Meter course={course} />
              <div className="grid grid-cols-[0.65fr_1fr_1fr] gap-1 rounded-media border border-line bg-surface-2 p-1 text-xs">
                {["All", "Remaining", "Completed"].map((f) => (
                  <button
                    key={f}
                    aria-pressed={filter === f}
                    onClick={() => setFilter(f)}
                    className="min-h-11 rounded-control font-semibold aria-pressed:bg-brand-700 aria-pressed:text-paper"
                  >
                    {f}
                  </button>
                ))}
              </div>
            </>
          )}
          {!rows.length && (
            <p className="text-sm text-body">
              {filter === "Remaining"
                ? "All lessons complete."
                : "No completed lessons yet."}
            </p>
          )}
        </div>
        <ol
          id="syllabus"
          className={
            "max-h-[65vh] divide-y divide-line overflow-auto xl:block " +
            (expanded ? "" : "hidden")
          }
        >
          {rows.map((l) => {
            const i = lessons.indexOf(l);
            const active = playable && current === l;
            const Icon = l.completed
              ? CircleCheck
              : l.videoId
                ? Play
                : LockKeyhole;
            const label = (
              <>
                <Icon
                  size={18}
                  className={
                    l.completed
                      ? "shrink-0 text-success"
                      : "shrink-0 text-brand-600"
                  }
                />
                <span className="min-w-0 break-words">
                  <span className="block text-xs text-body">
                    {i + 1}
                    {l.section && " · " + l.section}
                    {!l.required && " · Optional"}
                    {l.completed
                      ? " · Completed " +
                        new Date(l.completed).toLocaleDateString("en-GB", {
                          timeZone: "UTC",
                        })
                      : l.seconds
                        ? " · " + clock(l.seconds)
                        : ""}
                  </span>
                  <span
                    className={
                      l.completed
                        ? "text-success line-through"
                        : "font-semibold"
                    }
                  >
                    {l.title}
                  </span>
                </span>
              </>
            );
            const style = "flex items-center gap-3 px-5 py-4 text-sm ";
            return (
              <li key={l.id}>
                {l.videoId ? (
                  <Link
                    prefetch={false}
                    aria-current={active ? "step" : undefined}
                    href={learningLink(id, l.id)}
                    className={
                      style +
                      "hover:bg-surface-2 aria-[current=step]:bg-brand-50"
                    }
                  >
                    {label}
                  </Link>
                ) : (
                  <div className={style}>{label}</div>
                )}
              </li>
            );
          })}
        </ol>
      </section>
    </div>
  );
}
