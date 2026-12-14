export function calendar(s: {
  title: string;
  id: string;
  start: string;
  end: string | null;
  minutes?: number;
  venue?: string | null;
}) {
  const stamp = (d: string) =>
    new Date(d).toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
  const escape = (v: string) =>
    v.replace(/[\r\n]/g, " ").replace(/[;,\\]/g, "\\$&");
  return (
    "data:text/calendar;charset=utf-8," +
    encodeURIComponent(
      [
        "BEGIN:VCALENDAR",
        "VERSION:2.0",
        "PRODID:-//FutureFlip//Events//EN",
        "BEGIN:VEVENT",
        "UID:" + s.id + "@futureflipmultimedia.com",
        "DTSTAMP:" + stamp(s.start),
        "DTSTART:" + stamp(s.start),
        ...(s.end ? ["DTEND:" + stamp(s.end)] : []),
        "SUMMARY:" + escape(s.title),
        ...(s.venue === undefined
          ? ["DESCRIPTION:Join from My FutureFlip under Masterclasses."]
          : s.venue
            ? ["LOCATION:" + escape(s.venue)]
            : []),
        ...(s.minutes
          ? [
              "BEGIN:VALARM",
              "TRIGGER:-PT" + s.minutes + "M",
              "ACTION:DISPLAY",
              "DESCRIPTION:" + escape(s.title),
              "END:VALARM",
            ]
          : []),
        "END:VEVENT",
        "END:VCALENDAR",
        "",
      ].join("\r\n"),
    )
  );
}
