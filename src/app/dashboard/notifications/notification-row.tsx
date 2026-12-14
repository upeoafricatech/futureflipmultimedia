"use client";
import { useId, useState, useTransition, type ReactNode } from "react";
import { ChevronDown, CheckCheck, LoaderCircle } from "lucide-react";
import { rowLayout } from "./layout-styles";
import { useLocalZone } from "../local-time";
import { EVENT_TZ } from "@/components/events/utils";

const format = new Intl.DateTimeFormat("en-GB", {
  timeZone: EVENT_TZ,
  day: "numeric",
  month: "short",
  year: "numeric",
});
export function NotificationRow({
  id,
  version,
  localDate,
  title,
  unread,
  kind,
  markReadAction,
  children,
}: {
  id: string;
  version: string;
  localDate?: string;
  title: string;
  unread: boolean;
  kind: string;
  markReadAction: (id: string, version: string) => Promise<boolean>;
  children: ReactNode;
}) {
  const panel = useId();
  const [open, setOpen] = useState(false);
  const [failed, setFailed] = useState(false);
  const [pending, start] = useTransition();
  function save() {
    if (!unread || pending) return;
    setFailed(false);
    start(async () => {
      try {
        setFailed(!(await markReadAction(id, version)));
      } catch {
        setFailed(true);
      }
    });
  }
  const zone = useLocalZone();
  const date = (
    <time dateTime={localDate ?? version}>
      {localDate
        ? new Date(localDate).toLocaleDateString("en-GB", {
            timeZone: zone,
            day: "numeric",
            month: "short",
            year: "numeric",
          })
        : format.format(new Date(version))}
    </time>
  );
  return (
    <li>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panel}
        onClick={() => {
          setOpen(!open);
          if (!open) save();
        }}
        className={
          rowLayout +
          " grid w-full cursor-pointer py-4 text-left hover:bg-brand-50 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-600 " +
          (unread ? "bg-brand-50/60" : "bg-paper")
        }
      >
        <span className="flex min-w-0 items-center gap-3 wrap-anywhere">
          <span
            aria-hidden
            className={
              "size-2 shrink-0 rounded-full " +
              (unread ? "bg-brand-600" : "bg-transparent")
            }
          />
          <span className="min-w-0 wrap-anywhere">
            <span
              className={
                "block " +
                (unread ? "font-semibold text-night" : "font-medium text-body")
              }
            >
              {title}
            </span>
            <span className="mt-1 block text-xs text-body">
              {kind}
              <span className="sm:hidden"> · {date}</span>
            </span>
          </span>
        </span>
        <span className="hidden text-sm text-body sm:block">{date}</span>
        <span
          aria-live="polite"
          className={
            "inline-flex w-fit items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold " +
            (unread ? "bg-mic-gold text-stage" : "bg-surface-2 text-body")
          }
        >
          {pending ? (
            <>
              <LoaderCircle size={14} className="motion-safe:animate-spin" />
              Saving
            </>
          ) : unread ? (
            "Unread"
          ) : (
            <>
              <CheckCheck size={15} />
              Read
            </>
          )}
        </span>
        <ChevronDown size={18} className={open ? "rotate-180" : ""} />
      </button>
      <div
        id={panel}
        hidden={!open}
        className="space-y-3 px-4 pt-2 pb-4 text-body wrap-anywhere sm:pr-6 sm:pl-11"
      >
        {children}
        {failed && unread && (
          <p role="alert" className="text-sm">
            Could not mark as read.{" "}
            <button
              className="min-h-11 font-semibold text-brand-700 underline"
              onClick={save}
            >
              Try again
            </button>
          </p>
        )}
      </div>
    </li>
  );
}
