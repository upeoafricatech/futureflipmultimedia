import { Target, Backpack, Check, ArrowRight } from "lucide-react";
import Link from "next/link";
import { type Course, learningLink, progress } from "@/lib/learning";
export function Overview({
  course,
  summary,
}: {
  course: Course;
  summary: string;
}) {
  const { next } = progress(course);
  return (
    <section className="space-y-5">
      <p className="max-w-3xl text-body">{summary}</p>
      <CourseGoals {...course} />
      {next?.videoId && (
        <Link
          className="inline-flex min-h-11 items-center gap-2 rounded-pill bg-studio px-5 font-semibold text-paper"
          href={learningLink(course.id, next.id)}
        >
          Go to lesson
          <ArrowRight size={17} />
        </Link>
      )}
    </section>
  );
}

export function CourseGoals({
  outcomes,
  prerequisites,
}: Pick<Course, "outcomes" | "prerequisites">) {
  return (
    <div className="@container">
      <div className="grid gap-4 @xl:grid-cols-2">
        {[
          { label: "What you’ll learn", text: outcomes, Icon: Target },
          { label: "Before you start", text: prerequisites, Icon: Backpack },
        ].map(({ label, text, Icon }, i) => {
          const lines = text
            .split(/\n+/)
            .map((t) => t.replace(/^\s*[-•*]\s*/, "").trim())
            .filter(Boolean);
          return (
            <div
              key={label}
              className={
                "rounded-media border p-5 wrap-anywhere " +
                (i
                  ? "border-mic-gold/40 bg-mic-gold/10"
                  : "border-brand-200 bg-brand-50")
              }
            >
              <h2 className="mb-4 flex items-center gap-3 text-xl font-semibold">
                <span
                  className={
                    "grid size-10 shrink-0 place-items-center rounded-control " +
                    (i ? "bg-mic-gold text-night" : "bg-brand-600 text-paper")
                  }
                >
                  <Icon size={21} />
                </span>
                {label}
              </h2>
              <ul className="space-y-3">
                {(lines.length ? lines : ["To be announced"]).map((line, n) => (
                  <li key={n} className="flex gap-3 text-body">
                    <Check
                      size={17}
                      className={
                        "mt-1 shrink-0 " + (i ? "text-night" : "text-brand-600")
                      }
                    />
                    {line}
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
    </div>
  );
}
