export const metrics = {
  signups: "Verified signups",
  enquiries: "Enquiries",
  tickets: "Tickets issued",
  guestTickets: "Guest tickets",
  admissions: "Check-ins",
  votes: "Counted votes",
  enrolments: "Confirmed enrolments",
  completions: "Courses completed",
  applications: "Applications",
};
export type Metric = keyof typeof metrics;
export type Point = { day: string; label: string } & Record<Metric, number>;
export function compareDays(
  series: Point[],
  days: 7 | 14 | 30,
  editor: boolean,
) {
  const current = series.slice(-days),
    previous = series.slice(-days * 2, -days);
  const keys = (Object.keys(metrics) as Metric[]).filter(
    (key) =>
      editor ||
      [
        "signups",
        "enquiries",
        "tickets",
        "guestTickets",
        "admissions",
      ].includes(key),
  );
  const rows = keys.map((key) => {
    const sum = (period: Point[]) => period.reduce((n, p) => n + p[key], 0);
    const total = sum(current),
      prior = sum(previous);
    return { key, label: metrics[key], total, prior, delta: total - prior };
  });
  return { current, previous, rows };
}
export function csvReport(report: ReturnType<typeof compareDays>) {
  const { current, previous, rows } = report;
  return [
    ["Date (GMT)", "Period", ...rows.map((r) => r.label)],
    ...[...previous, ...current].map((p, i) => [
      p.day,
      i < previous.length ? "Previous" : "Current",
      ...rows.map((r) => p[r.key]),
    ]),
  ]
    .map((line) => line.join(","))
    .join("\r\n");
}
