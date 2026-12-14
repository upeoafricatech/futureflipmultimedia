"use client";
import { Lobby, Roster, Attendance, ConfirmSession } from "./lobby";
import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import type { DailyCall } from "@daily-co/daily-js";
import { CalendarPlus, Video, Clock, RefreshCw } from "lucide-react";
import { type Slot } from "@/lib/live";
import { sessionTime } from "@/lib/programmes";
import { liveAction, planSession } from "./actions";
import { inputClass } from "@/components/admin/ui";

const primary =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-pill bg-mic-gold px-5 font-semibold text-night disabled:opacity-60";
const subtle =
  "inline-flex min-h-11 items-center gap-2 rounded-pill border border-line px-4 text-sm font-semibold text-brand-600 disabled:opacity-60";
export function Planner({ course }: { course: string }) {
  const [busy, start] = useTransition();
  const [message, set] = useState("");
  return (
    <form
      className="grid gap-4 rounded-media border border-line bg-paper p-5 sm:grid-cols-2"
      onSubmit={(e) => {
        e.preventDefault();
        const form = e.currentTarget;
        const data = new FormData(form);
        start(async () => {
          try {
            const result = await planSession({
              course,
              title: data.get("title"),
              start: new Date(data.get("start") + "Z").toISOString(),
              minutes: data.get("minutes"),
              count: data.get("count"),
            });
            set(result || "Session scheduled.");
            if (!result) form.reset();
          } catch {
            set("Check the date and connection, then retry.");
          }
        });
      }}
    >
      <h2 className="col-span-full flex items-center gap-2 text-xl font-semibold">
        <CalendarPlus />
        Schedule a session
      </h2>
      <label>
        Session title
        <input name="title" required maxLength={150} className={inputClass} />
      </label>
      <label>
        Start in Freetown (GMT)
        <input
          type="datetime-local"
          name="start"
          className={inputClass}
          required
        />
      </label>
      <label>
        Duration in minutes
        <input
          type="number"
          name="minutes"
          min={5}
          max={240}
          required
          defaultValue={60}
          className={inputClass}
        />
      </label>
      <label>
        Repeat
        <select name="count" className={inputClass}>
          {Array.from({ length: 12 }, (_, i) => (
            <option value={i + 1} key={i}>
              {i ? "Weekly for " + (i + 1) + " sessions" : "Once"}
            </option>
          ))}
        </select>
      </label>
      <p className="col-span-full text-sm text-body">
        You’ll host these sessions. Confirmed learners can join when you open
        the room. No recordings or transcripts are saved.
      </p>
      <div className="col-span-full flex flex-wrap items-center gap-4">
        <button className={primary} disabled={busy}>
          {busy ? "Saving…" : "Schedule"}
        </button>
        <span role="status">{message}</span>
      </div>
    </form>
  );
}
function calendar(s: Slot) {
  const stamp = (d: string) =>
    new Date(d).toISOString().replace(/[-:]/g, "").replace(".000", "");
  const title = s.title.replace(/[\r\n]/g, " ").replace(/[;,\\]/g, "\\$&");
  return (
    "data:text/calendar;charset=utf-8," +
    encodeURIComponent(
      [
        "BEGIN:VCALENDAR",
        "VERSION:2.0",
        "PRODID:-//FutureFlip//Classes//EN",
        "BEGIN:VEVENT",
        "UID:" + s.id + "@futureflipmultimedia.com",
        "DTSTAMP:" + stamp(s.start),
        "DTSTART:" + stamp(s.start),
        "DTEND:" + stamp(s.end),
        "SUMMARY:" + title,
        "DESCRIPTION:Join from My FutureFlip under Masterclasses.",
        "END:VEVENT",
        "END:VCALENDAR",
        "",
      ].join("\r\n"),
    )
  );
}

export function Sessions({
  items,
  editor = false,
  configured,
}: {
  items: Slot[];
  editor?: boolean;
  configured: boolean;
}) {
  const router = useRouter();
  const [time, tick] = useState(0);
  const [selected, select] = useState("");
  const [busy, start] = useTransition();
  const [message, set] = useState({ id: "", text: "" });
  const [ask, confirm] = useState<{ slot: Slot; action: "stop" | "cancel" }>();
  const active = items.find((s) => s.id === selected);
  const inRoom = active?.status === "live" || active?.status === "scheduled";
  // Daily can close its embedded UI before sending a leave event. A host
  // ending early must also trigger reconciliation before the scheduled end.
  const endedVisit =
    active?.status === "ended" && active.opened ? active.id : null;
  useEffect(() => {
    if (!endedVisit || !configured) return;
    const timer = setTimeout(() => {
      void liveAction({ id: endedVisit, editor, action: "sync" })
        .then(() => router.refresh())
        .catch(() => {});
    }, 12000);
    return () => clearTimeout(timer);
  }, [endedVisit, configured, editor, router]);
  const monitor = items.some(
    (s) => s.status === "live" || s.status === "scheduled",
  );
  const stale = items.find(
    (s) =>
      s.opened &&
      s.status === "ended" &&
      (!s.synced || Date.parse(s.synced) < Date.parse(s.end) + 120000) &&
      time >= Date.parse(s.end) + 120000,
  )?.id;
  const checked = useRef(new Set<string>());
  useEffect(() => {
    if (!stale || !configured || checked.current.has(stale)) return;
    checked.current.add(stale);
    void liveAction({ id: stale, editor, action: "sync" }).catch(() => {});
  }, [stale, editor, configured]);
  useEffect(() => {
    const update = () => tick(Date.now());
    const first = setTimeout(update, 0);
    const clock = setInterval(update, monitor ? 1000 : 30000);
    function refresh() {
      if (monitor && !document.hidden && navigator.onLine) router.refresh();
    }
    const timer = setInterval(refresh, inRoom ? 10000 : 20000);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      document.removeEventListener("visibilitychange", refresh);
      clearInterval(timer);
      clearInterval(clock);
      clearTimeout(first);
    };
  }, [monitor, inRoom, router]);
  function change(s: Slot, action: "stop" | "cancel" | "sync") {
    start(async () => {
      try {
        const result = await liveAction({ id: s.id, action, editor });
        set({ id: s.id, text: result.error || result.notice || "" });
        if (!result.error && action === "stop") select("");
        router.refresh();
      } catch {
        set({ id: s.id, text: "Check your connection and retry." });
      }
    });
  }
  return (
    <div className="space-y-4">
      {ask && (
        <ConfirmSession
          stop={ask.action === "stop"}
          title={ask.slot.title}
          cancel={() => confirm(undefined)}
          confirm={() => {
            change(ask.slot, ask.action);
            confirm(undefined);
          }}
        />
      )}
      {!configured && (editor || monitor) && (
        <p className="rounded-control bg-mic-gold/15 p-4 text-sm">
          {editor
            ? "Daily is not connected. Set DAILY_API_KEY on the server before hosting."
            : "Live video is not connected yet. Check back before your session."}
        </p>
      )}
      {!items.length && (
        <div className="grid justify-items-center gap-2 rounded-media border border-line bg-paper px-4 py-10 text-center">
          <span className="grid size-14 place-items-center rounded-full bg-mic-gold/20 text-brand-700">
            <CalendarPlus size={26} />
          </span>
          <h2 className="text-xl font-semibold">No live sessions yet</h2>
          <p className="text-sm text-body">
            {editor
              ? "Schedule a session above to invite confirmed learners."
              : "Your next session will appear here and in Notifications."}
          </p>
        </div>
      )}
      {[...items]
        .sort(
          (a, b) =>
            Number(["ended", "cancelled"].includes(a.status)) -
            Number(["ended", "cancelled"].includes(b.status)),
        )
        .map((s) => {
          const host = editor && !!s.host;
          const ongoing = s.status === "live" || s.status === "scheduled";
          const available =
            ongoing &&
            time >= Date.parse(s.start) - (host ? 600000 : 0) &&
            time < Date.parse(s.end);
          const joined = active?.id === s.id && ongoing;
          const state =
            ongoing && time >= Date.parse(s.end)
              ? "Closing"
              : ongoing && time && time < Date.parse(s.start)
                ? "Scheduled"
                : s.status === "scheduled" && time >= Date.parse(s.start)
                  ? "Waiting for host"
                  : s.status;
          return (
            <article
              key={s.id}
              className="min-w-0 space-y-4 rounded-media border border-line bg-paper p-4 sm:p-6"
            >
              <header className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h3 className="wrap-anywhere text-xl font-semibold">
                    {s.title}
                  </h3>
                  <p className="mt-1 text-sm text-body">
                    Hosted by {host ? "you" : s.hostName}
                  </p>
                </div>
                <span
                  className={
                    "rounded-pill px-3 py-1 text-sm font-semibold capitalize " +
                    (state === "live"
                      ? "bg-on-air text-paper"
                      : state === "ended"
                        ? "bg-success/10 text-success"
                        : state === "cancelled"
                          ? "bg-surface-3 text-body line-through"
                          : state === "Waiting for host"
                            ? "bg-mic-gold/25 text-night"
                            : "bg-brand-100 text-brand-700")
                  }
                >
                  {state}
                </span>
              </header>
              <p className="flex items-center gap-2 text-sm">
                <Clock size={17} />
                {sessionTime(s.start)} ·{" "}
                {Math.round((Date.parse(s.end) - Date.parse(s.start)) / 60000)}{" "}
                min
              </p>
              {ongoing && !joined && (host || !editor) && (
                <Lobby slot={s} time={time} />
              )}
              {joined && (
                <Room
                  id={s.id}
                  editor={editor}
                  onClose={(text) => {
                    select("");
                    set({ id: s.id, text });
                    router.refresh();
                  }}
                />
              )}
              <div className="flex flex-wrap gap-2">
                {ongoing && (host || !editor) && !joined && (
                  <button
                    className={primary}
                    disabled={
                      !configured ||
                      inRoom ||
                      !available ||
                      (!host && s.status !== "live")
                    }
                    onClick={() => {
                      set({ id: "", text: "" });
                      select(s.id);
                    }}
                  >
                    <Video size={18} />
                    {host
                      ? s.opened
                        ? "Rejoin as host"
                        : "Start session"
                      : "Join session"}
                  </button>
                )}
                {ongoing && (
                  <a
                    download="futureflip.ics"
                    href={calendar(s)}
                    className={subtle}
                  >
                    <CalendarPlus size={16} />
                    Add to calendar
                  </a>
                )}
                {host && s.status === "scheduled" && !joined && (
                  <button
                    disabled={busy}
                    className={subtle}
                    onClick={() => confirm({ slot: s, action: "cancel" })}
                  >
                    Cancel session
                  </button>
                )}
                {host && s.opened && s.status === "live" && (
                  <button
                    disabled={busy}
                    className={subtle}
                    onClick={() => confirm({ slot: s, action: "stop" })}
                  >
                    End for everyone
                  </button>
                )}
                {s.opened && (
                  <button
                    disabled={busy}
                    className={subtle}
                    onClick={() => change(s, "sync")}
                  >
                    <RefreshCw size={15} />
                    Refresh attendance
                  </button>
                )}
              </div>
              {host && s.status === "scheduled" && (
                <p className="text-sm text-body">
                  Host access opens 10 minutes early. Members enter from the
                  scheduled start.
                </p>
              )}
              {message.id === s.id && (
                <p role="status" className="text-sm text-brand-600">
                  {message.text}
                </p>
              )}
              {s.opened &&
                (editor ? (
                  <Roster items={s.attendance} />
                ) : (
                  <Attendance slot={s} />
                ))}
            </article>
          );
        })}
    </div>
  );
}
function Room({
  id,
  editor,
  onClose,
}: {
  id: string;
  editor: boolean;
  onClose: (text: string) => void;
}) {
  const mount = useRef<HTMLDivElement>(null);
  const close = useRef(onClose);
  useEffect(() => {
    close.current = onClose;
  }, [onClose]);
  const [status, set] = useState("Connecting…");
  useEffect(() => {
    let disposed = false,
      call: DailyCall | undefined;
    const finish = (text: string) => {
      if (!disposed) {
        disposed = true;
        close.current(text);
      }
    };
    async function connect() {
      const daily = (await import("@daily-co/daily-js")).default;
      if (disposed || !mount.current) return;
      const { ticket, error } = await liveAction({
        id,
        editor,
        action: editor ? "host" : "join",
      });
      if (disposed || !mount.current) return;
      if (!ticket) {
        finish(error || "Unable to join.");
        return;
      }
      call = daily.createFrame(mount.current, {
        showLeaveButton: true,
        showFullscreenButton: true,
        iframeStyle: { width: "100%", height: "100%", border: "0" },
      });
      call
        .on("joined-meeting", async () => {
          if (disposed) return;
          set("Connected");
          if (editor) {
            try {
              const result = await liveAction({ id, editor, action: "open" });
              if (result.error) finish(result.error);
            } catch {
              finish("Unable to open the session. Rejoin to retry.");
            }
          }
        })
        .on("left-meeting", () => {
          if (disposed) return;
          finish(
            "You left the room. Attendance may take a few minutes to update.",
          );
          void liveAction({ id, editor, action: "sync" }).catch(() => {});
        })
        .on("error", () => finish("Connection interrupted. Please rejoin."));
      set("Check your devices or join listen-only.");
      await call.join({
        url: ticket.url,
        token: ticket.token,
        startAudioOff: true,
        startVideoOff: true,
      });
    }
    void connect().catch(() =>
      finish("Could not join. Check your connection and device permissions."),
    );
    return () => {
      disposed = true;
      void call?.destroy().catch(() => {});
    };
  }, [id, editor]);
  return (
    <div className="space-y-2">
      <p className="text-sm text-body" role="status">
        {status}
      </p>
      <div
        className="h-[70dvh] min-h-72 landscape:max-lg:h-[85dvh] landscape:max-lg:min-h-56 overflow-hidden rounded-media bg-surface-3"
        ref={mount}
      />
      <button
        className={subtle}
        onClick={() => {
          onClose("You left the session.");
          void liveAction({ id, editor, action: "sync" }).catch(() => {});
        }}
      >
        Leave session
      </button>
    </div>
  );
}
