"use client";
import { useState } from "react";
import {
  compareDays,
  csvReport,
  type Point,
  type Metric,
} from "@/lib/operations";
import { Download } from "lucide-react";

export function ActivityChart({
  series,
  editor,
}: {
  series: Point[];
  editor: boolean;
}) {
  const [days, setDays] = useState<7 | 14 | 30>(14);
  const [metric, setMetric] = useState<Metric>("tickets");
  const report = compareDays(series, days, editor);
  const { current, previous, rows } = report;
  const { key, label, total, prior, delta } =
    rows.find((r) => r.key === metric) ?? rows[0];
  const max = Math.max(1, ...current.map((p) => p[key]));
  return (
    <section
      aria-label="Activity report"
      className="min-w-0 rounded-xl border border-line bg-white p-4 lg:col-span-2 sm:p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-semibold">Activity</h2>
        <a
          download={
            "futureflip-" + current[days - 1].day + "-" + days + "d.csv"
          }
          href={
            "data:text/csv;charset=utf-8," +
            encodeURIComponent(csvReport(report))
          }
          className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-brand-600 hover:underline"
        >
          <Download aria-hidden className="size-4" />
          Export all metrics
        </a>
      </div>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
        <select
          aria-label="Activity metric"
          value={key}
          onChange={(e) => setMetric(e.target.value as Metric)}
          className="min-h-11 max-w-full rounded-lg border border-line px-3 text-sm font-medium"
        >
          {rows.map((r) => (
            <option key={r.key} value={r.key}>
              {r.label}
            </option>
          ))}
        </select>
        <div
          role="group"
          aria-label="Reporting period"
          className="flex rounded-lg bg-surface-2 p-1"
        >
          {([7, 14, 30] as const).map((d) => (
            <button
              type="button"
              key={d}
              aria-pressed={days === d}
              onClick={() => setDays(d)}
              className="min-h-10 cursor-pointer rounded-md px-2 text-sm font-medium aria-pressed:bg-brand-600 aria-pressed:text-white"
            >
              {d} days
            </button>
          ))}
        </div>
      </div>
      <p
        aria-live="polite"
        className="mt-4 flex flex-wrap items-baseline gap-2 text-sm tabular-nums"
      >
        <span className="sr-only">{label}</span>
        <strong className="text-3xl">{total.toLocaleString("en-GB")}</strong>
        <span>
          {delta > 0 ? "+" : ""}
          {delta} vs previous {days} days ({prior})
        </span>
      </p>
      <div
        aria-hidden
        className="mt-4 flex h-28 items-end gap-1 border-b border-line bg-surface-2"
      >
        {current.map((p) => (
          <div
            key={p.day}
            title={p.label + " · " + p[key]}
            className="flex h-full flex-1 items-end"
          >
            <span
              className="w-full rounded-t-sm bg-brand-500 hover:bg-brand-600"
              style={{
                height: p[key] ? "max(3px, " + (100 * p[key]) / max + "%)" : 0,
              }}
            />
          </div>
        ))}
      </div>
      <div className="mt-2 flex justify-between text-xs">
        <span>{current[0].label}</span>
        <span>{current[days - 1].label} · GMT</span>
      </div>
      <details className="mt-3 text-sm">
        <summary className="cursor-pointer py-3 font-medium text-brand-600">
          Daily figures
        </summary>
        <p>
          Includes today so far. Guest tickets are part of issued tickets.
          Counts reflect current status.
        </p>
        <table className="mt-3 w-full text-left text-sm tabular-nums">
          <caption className="sr-only">{label} by date in Freetown</caption>
          <thead>
            <tr>
              <th colSpan={2}>Current</th>
              <th colSpan={2}>Previous</th>
            </tr>
          </thead>
          <tbody>
            {current.map((p, i) => (
              <tr className="border-t border-line" key={p.day}>
                <th className="py-2 font-normal">{p.label}</th>
                <td>{p[key]}</td>
                <th className="font-normal">{previous[i].label}</th>
                <td>{previous[i][key]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </section>
  );
}
