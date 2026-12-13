import { EVENT_TZ } from "@/components/events/utils";

const freetownDay = new Intl.DateTimeFormat("en-CA", {
  timeZone: EVENT_TZ,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

type EventTime = {
  starts_at: string;
  ends_at: string | null;
  cancelled: boolean;
};
export function ticketStatus(
  state: "pending" | "issued" | "used" | "review" | "rejected",
  event: EventTime,
  listed: boolean,
  now: number,
) {
  const end = Date.parse(event.ends_at || event.starts_at);
  // The reader may be in a different time zone from the event.
  const pastDay =
    now >= end && freetownDay.format(now) !== freetownDay.format(end);
  const ended = pastDay || (!!event.ends_at && now >= end);
  const history = pastDay || event.cancelled || state === "rejected" || !listed;
  const active = !history && !ended && state === "issued";
  const label = event.cancelled
    ? "Cancelled"
    : state === "rejected"
      ? "Payment declined"
      : !listed && !ended
        ? "Unavailable"
        : ended
          ? "Event ended"
          : state === "used"
            ? "Checked in"
            : state === "pending"
              ? "Payment pending"
              : state === "review"
                ? "Payment in review"
                : "Active";
  return { history, active, label, ended };
}
