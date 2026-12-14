"use client";
import { useState, useRef, useEffect } from "react";
import {
  Mic,
  Video,
  Headphones,
  Users,
  Radio,
  CalendarX,
  CheckCircle2,
} from "lucide-react";
import { type Slot, duration } from "@/lib/live";
import { inputClass } from "@/components/admin/ui";

export function DeviceCheck() {
  const [result, set] = useState("");
  const [busy, checking] = useState(false);
  async function test(kind: "audio" | "video") {
    checking(true);
    const device = kind === "audio" ? "Microphone" : "Camera";
    set("Allow access to check your device.");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        [kind]: true,
      });
      const tracks = stream.getTracks();
      const ready = tracks.some((t) => t.readyState === "live");
      tracks.forEach((t) => t.stop());
      set(
        ready
          ? device + " ready. Access released."
          : device + " unavailable. You can still listen.",
      );
    } catch {
      set(
        device + " unavailable. Check browser permissions or join listen-only.",
      );
    } finally {
      checking(false);
    }
  }
  return (
    <details className="rounded-control bg-brand-50 px-4 py-1 text-sm">
      <summary className="cursor-pointer py-3 font-semibold text-brand-700">
        Check camera and microphone
      </summary>
      <p>
        Optional. Each test briefly activates one device. Nothing is shared.
      </p>
      <div className="my-2 flex flex-wrap gap-2">
        {(["audio", "video"] as const).map((k) => (
          <button
            key={k}
            type="button"
            disabled={busy}
            className="inline-flex min-h-11 items-center gap-2 rounded-pill border border-brand-200 bg-paper px-4 font-semibold disabled:opacity-60"
            onClick={() => test(k)}
          >
            {k === "audio" ? (
              <>
                <Mic size={16} />
                Test microphone
              </>
            ) : (
              <>
                <Video size={16} />
                Test camera
              </>
            )}
          </button>
        ))}
      </div>
      <p role="status" className="mb-2">
        {result}
      </p>
    </details>
  );
}
export function countdown(ms: number) {
  const seconds = Math.max(0, Math.ceil(ms / 1000));
  return [
    Math.floor(seconds / 3600),
    Math.floor(seconds / 60) % 60,
    seconds % 60,
  ]
    .map((n) => String(n).padStart(2, "0"))
    .join(":");
}
export function Lobby({ slot, time }: { slot: Slot; time: number }) {
  const delta = Date.parse(slot.start) - time;
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-media bg-linear-to-r from-brand-100 to-mic-gold/15 p-4 sm:p-5">
        <div className="flex items-center gap-3">
          <span className="grid size-11 shrink-0 place-items-center rounded-full bg-paper text-brand-700">
            <Headphones />
          </span>
          <div>
            <p className="font-semibold">Join listen-only</p>
            <p className="text-sm text-body">
              Camera and mic start off. No recording.
            </p>
          </div>
        </div>
        {time > 0 && delta > 0 && (
          <div className="text-sm text-brand-700">
            Starts in{" "}
            <strong className="block text-xl tabular-nums">
              {delta > 86400000
                ? Math.ceil(delta / 86400000) + " days"
                : countdown(delta)}
            </strong>
          </div>
        )}
      </div>
      <DeviceCheck />
    </div>
  );
}
export function Roster({ items }: { items: Slot["attendance"] }) {
  const [q, search] = useState("");
  const rows = items.filter((a) =>
    a.name.toLowerCase().includes(q.trim().toLowerCase()),
  );
  return (
    <details className="border-t border-line pt-3">
      <summary className="cursor-pointer py-2 font-semibold">
        <Users size={17} className="mr-2 inline" />
        Attendance · {items.length}
      </summary>
      {!items.length ? (
        <p className="mt-3 text-sm text-body">No confirmed visits yet.</p>
      ) : (
        <>
          <p className="mb-3 text-sm text-body">
            Average time attended ·{" "}
            {duration(
              Math.round(
                items.reduce((n, a) => n + a.seconds, 0) / items.length,
              ),
            )}
          </p>
          <input
            type="search"
            className={inputClass}
            aria-label="Search attendance"
            placeholder="Search learners"
            value={q}
            onChange={(e) => search(e.target.value)}
          />
          <ul className="mt-2 max-h-80 divide-y divide-line overflow-auto">
            {rows.map((a, i) => (
              <li key={i} className="flex justify-between gap-3 py-3 text-sm">
                <span className="wrap-anywhere">{a.name}</span>
                <strong className="shrink-0 tabular-nums text-success">
                  {duration(a.seconds)}
                </strong>
              </li>
            ))}
          </ul>
          {!rows.length && <p role="status">No matching learners.</p>}
        </>
      )}
    </details>
  );
}
export function ConfirmSession({
  stop,
  title,
  cancel,
  confirm,
}: {
  stop: boolean;
  title: string;
  cancel: () => void;
  confirm: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current!;
    d.showModal();
    return () => d.close();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-labelledby="session-confirm"
      onCancel={cancel}
      className="fixed inset-0 m-auto w-[calc(100%-2rem)] max-w-md space-y-4 rounded-media bg-paper p-6 text-night shadow-xl backdrop:bg-night/60"
    >
      {stop ? (
        <Radio className="text-on-air" />
      ) : (
        <CalendarX className="text-brand-600" />
      )}
      <h2 id="session-confirm" className="text-xl font-semibold">
        {stop ? "End for everyone?" : "Cancel session?"}
      </h2>
      <p className="wrap-anywhere font-semibold">{title}</p>
      <p className="text-sm text-body">
        {stop
          ? "Everyone will disconnect. Attendance will update after Daily confirms the visits."
          : "Members will see the cancellation and can no longer join this session."}
      </p>
      <div className="flex flex-wrap justify-end gap-3">
        <button className="min-h-11 px-3 font-semibold" onClick={cancel}>
          Go back
        </button>
        <button
          className="min-h-11 rounded-pill bg-studio px-5 font-semibold text-paper"
          onClick={confirm}
        >
          {stop ? "End for everyone" : "Cancel session"}
        </button>
      </div>
    </dialog>
  );
}
export function Attendance({ slot: s }: { slot: Slot }) {
  return (
    <div className="flex items-center gap-3 rounded-control bg-surface-2 p-4">
      {s.seconds > 0 && <CheckCircle2 className="shrink-0 text-success" />}
      <div>
        <p className="font-semibold">
          {s.status === "ended" ? "Session finished" : "Your attendance"}
        </p>
        <p className="text-sm text-body">
          {s.seconds
            ? "Attended · " + duration(s.seconds)
            : "No confirmed visits yet. Attendance can take a few minutes to update."}
        </p>
      </div>
    </div>
  );
}
