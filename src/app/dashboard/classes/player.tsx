"use client";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { Play, Check, RotateCcw, ArrowRight, ExternalLink } from "lucide-react";
import { clock, type Episode } from "@/lib/learning";
import { saveProgress } from "./actions";
import { Celebration } from "./celebration";

type Player = {
  getCurrentTime: () => number;
  getDuration: () => number;
  getPlayerState: () => number;
  destroy: () => void;
};
type Api = {
  Player: new (
    el: HTMLIFrameElement,
    config: {
      events: {
        onReady: () => void;
        onStateChange: (event: { data: number }) => void;
        onError: () => void;
      };
    },
  ) => Player;
};
type Host = Window & { YT?: Api; onYouTubeIframeAPIReady?: () => void };
let loading: Promise<Api> | undefined;
function youtube() {
  const host = window as Host;
  if (host.YT?.Player) return Promise.resolve(host.YT);
  if (!loading)
    loading = new Promise<Api>((resolve, reject) => {
      const prior = host.onYouTubeIframeAPIReady;
      const script = document.createElement("script");
      const timer = window.setTimeout(fail, 15000);
      function fail() {
        clearTimeout(timer);
        script.remove();
        loading = undefined;
        reject(Error("Player unavailable"));
      }
      host.onYouTubeIframeAPIReady = () => {
        prior?.();
        clearTimeout(timer);
        if (host.YT?.Player) resolve(host.YT);
        else fail();
      };
      script.src = "https://www.youtube.com/iframe_api";
      script.onerror = fail;
      document.head.appendChild(script);
    });
  return loading;
}
export function PlayerPane({
  lesson,
  classId,
  next,
  nextTitle,
  moduleDone,
}: {
  lesson: Episode;
  classId: string;
  next?: string;
  nextTitle?: string;
  moduleDone: boolean;
}) {
  const root = useRef<HTMLDivElement>(null),
    player = useRef<Player | null>(null);
  const previous = useRef(lesson.updated),
    seconds = useRef(lesson.seconds);
  const chain = useRef(Promise.resolve()),
    finished = useRef(!!lesson.completed);
  const [start, play] = useState<number | null>(null),
    [ended, end] = useState(false),
    [issue, fail] = useState(false);
  const [complete, mark] = useState(!!lesson.completed),
    [pending, wait] = useState(false);
  const [warning, warn] = useState(""),
    [ready, setReady] = useState(false);
  const [milestone, celebrate] = useState("");
  const retry = useRef<"manual" | "ended" | null>(null);
  const save = useCallback(
    (position: number, completion: "manual" | "ended" | null = null) => {
      if (
        !Number.isFinite(position) ||
        finished.current ||
        (!completion && retry.current)
      )
        return;
      seconds.current = Math.min(86400, Math.max(0, Math.floor(position)));
      if (completion) {
        retry.current = completion;
        wait(true);
      }
      const point = seconds.current;
      chain.current = chain.current.then(async () => {
        if (finished.current) return;
        try {
          const result = await saveProgress({
            version: lesson.version,
            classId,
            seconds: point,
            completion,
            previous: previous.current,
          });
          if (!result.value) {
            warn(result.error);
            return;
          }
          previous.current = result.value.updated;
          if (result.value.completed) {
            finished.current = true;
            mark(true);
            celebrate(
              result.value.earned
                ? "Masterclass complete"
                : moduleDone
                  ? "Module complete"
                  : "Lesson complete",
            );
            retry.current = null;
            end(true);
            play(null);
          }
          warn("");
        } catch {
          warn("Progress has not synced. Check your connection and retry.");
        } finally {
          if (completion) wait(false);
        }
      });
    },
    [classId, lesson.version, moduleDone],
  );
  useEffect(() => {
    if (start === null || !root.current || !lesson.videoId) return;
    const mount = root.current;
    let disposed = false,
      active = false;
    const video = lesson.videoId;
    const timer = window.setTimeout(() => {
      if (!disposed && !active) {
        fail(true);
        play(null);
      }
    }, 22000);
    const capture = () => {
      const p = player.current;
      if (active && p?.getPlayerState?.() === 1) save(p.getCurrentTime());
    };
    const interval = window.setInterval(capture, 15000);
    const visibility = () => {
      if (document.hidden) capture();
    };
    document.addEventListener("visibilitychange", visibility);
    youtube()
      .then((api) => {
        if (disposed) return;
        const frame = document.createElement("iframe");
        frame.title = lesson.title;
        frame.allow =
          "autoplay; encrypted-media; picture-in-picture; fullscreen";
        frame.allowFullscreen = true;
        frame.referrerPolicy = "strict-origin-when-cross-origin";
        frame.className = "size-full";
        const params = new URLSearchParams({
          origin: location.origin,
          enablejsapi: "1",
          playsinline: "1",
          rel: "0",
          start: String(start),
          autoplay: "1",
        });
        frame.src =
          "https://www.youtube-nocookie.com/embed/" + video + "?" + params;
        mount.replaceChildren(frame);
        player.current = new api.Player(frame, {
          events: {
            onReady() {
              if (disposed) return;
              active = true;
              setReady(true);
              clearTimeout(timer);
            },
            onError() {
              if (!disposed) {
                active = false;
                fail(true);
                play(null);
              }
            },
            onStateChange({ data }) {
              const p = player.current;
              if (disposed || !active || !p) return;
              if (data === 2) save(p.getCurrentTime());
              if (data === 0 && p.getDuration() > 0) {
                active = false;
                end(true);
                play(null);
                save(p.getDuration(), "ended");
              }
            },
          },
        });
      })
      .catch(() => {
        if (!disposed) {
          fail(true);
          play(null);
        }
      });
    return () => {
      disposed = true;
      clearTimeout(timer);
      clearInterval(interval);
      document.removeEventListener("visibilitychange", visibility);
      capture();
      player.current?.destroy();
      player.current = null;
      mount.replaceChildren();
    };
  }, [start, lesson.title, lesson.videoId, save]);
  const button =
    "inline-flex min-h-11 items-center justify-center gap-2 rounded-pill bg-mic-gold px-5 font-semibold text-night";
  function begin(position: number) {
    fail(false);
    celebrate("");
    end(false);
    setReady(false);
    play(position);
  }
  return (
    <div className="space-y-4">
      <div
        className={
          "relative grid place-items-center overflow-hidden rounded-media bg-studio text-paper " +
          (ended ? "min-h-80 py-5" : "aspect-video")
        }
      >
        <div ref={root} className="absolute inset-0" />
        {start !== null && !ready && !issue && (
          <span role="status" className="pointer-events-none absolute">
            Loading lesson…
          </span>
        )}
        {issue ? (
          <div className="relative space-y-2 p-4 text-center text-sm">
            <p>Could not play this lesson.</p>
            <button
              className={button}
              onClick={() => {
                play(null);
                fail(false);
              }}
            >
              Try again
            </button>
            <a
              className="mx-3 inline-flex items-center gap-1 underline"
              target="_blank"
              rel="noopener noreferrer"
              href={"https://youtu.be/" + lesson.videoId}
            >
              Open on YouTube
              <ExternalLink size={14} />
            </a>
          </div>
        ) : (
          start === null && (
            <div className="relative grid justify-items-center gap-2 p-3 text-center">
              {ended && complete && <Celebration burst={!!milestone} />}
              {ended && (
                <p role="status" className="text-xl font-semibold sm:text-2xl">
                  {milestone ? (
                    <>
                      <span className="block text-mic-gold">Woohoo!</span>
                      {milestone}
                    </>
                  ) : complete ? (
                    "Lesson complete"
                  ) : pending ? (
                    "Saving progress…"
                  ) : (
                    "End of lesson"
                  )}
                </p>
              )}
              {ended && complete && nextTitle && (
                <p className="mb-2 text-sm">Up next · {nextTitle}</p>
              )}
              {ended && complete && !next && (
                <Link href="/dashboard/classes?tab=history" className={button}>
                  View learning history <ArrowRight size={17} />
                </Link>
              )}
              {ended && next && complete && !pending && (
                <Link href={next} className={button}>
                  Next lesson <ArrowRight size={17} />
                </Link>
              )}
              <button
                onClick={() => begin(!complete && !ended ? seconds.current : 0)}
                className={
                  ended
                    ? "flex min-h-11 items-center gap-2 rounded-pill border border-paper/40 px-5 text-sm"
                    : button
                }
              >
                <Play size={18} fill="currentColor" />
                {complete || ended
                  ? "Replay lesson"
                  : lesson.seconds
                    ? "Resume at " + clock(lesson.seconds)
                    : "Play lesson"}
              </button>
              {!complete && !ended && lesson.seconds > 0 && (
                <button
                  className="flex min-h-10 items-center gap-2 text-sm"
                  onClick={() => begin(0)}
                >
                  <RotateCcw size={15} />
                  Start over
                </button>
              )}
            </div>
          )
        )}
      </div>
      {warning && (
        <p role="alert" className="rounded-control bg-surface-3 p-3 text-sm">
          {warning}{" "}
          <button
            className="underline"
            onClick={() => save(seconds.current, retry.current)}
          >
            Retry save
          </button>
        </p>
      )}
      <div className="flex flex-wrap items-center justify-between gap-3">
        {complete ? (
          <span className="inline-flex items-center gap-2 font-semibold text-success">
            <Check size={19} />
            Completed
          </span>
        ) : (
          <button
            className="inline-flex min-h-11 items-center gap-2 rounded-pill border border-brand-600 px-4 font-semibold text-brand-700"
            disabled={pending}
            onClick={() =>
              save(
                player.current?.getCurrentTime?.() ?? seconds.current,
                "manual",
              )
            }
          >
            <Check size={17} />
            {pending ? "Saving…" : "Mark complete"}
          </button>
        )}
        {lesson.captions && (
          <span className="text-sm text-body">
            Captions · {lesson.captions}
          </span>
        )}
      </div>
      {lesson.notes && (
        <div className="rounded-media border border-line bg-paper p-5">
          <h3 className="font-semibold">Lesson notes</h3>
          <p className="mt-2 whitespace-pre-wrap text-body">{lesson.notes}</p>
        </div>
      )}
    </div>
  );
}
