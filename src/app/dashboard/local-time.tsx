"use client";
import { useSyncExternalStore } from "react";
import { EVENT_TZ } from "@/components/events/utils";
const subscribe = () => () => {};
const zone = () => Intl.DateTimeFormat().resolvedOptions().timeZone || EVENT_TZ;
export function useLocalZone() {
  return useSyncExternalStore(subscribe, zone, () => EVENT_TZ);
}
export function LocalTime({ value }: { value: string }) {
  const timeZone = useLocalZone();
  return (
    <time dateTime={value} className="text-sm text-body">
      {new Date(value).toLocaleString("en-GB", {
        timeZone,
        weekday: "short",
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        timeZoneName: "short",
      })}
    </time>
  );
}
