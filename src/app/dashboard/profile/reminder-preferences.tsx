"use client";
import { useEffect, useState, useTransition } from "react";
import { channels } from "./channels";
import { Switch } from "./switch";
export function ReminderPreferences() {
  const [prefs, set] = useState<Awaited<ReturnType<typeof channels>>>();
  const [note, message] = useState("");
  const [busy, start] = useTransition();
  const [supported, support] = useState(false);
  useEffect(() => {
    let mounted = true;
    async function read() {
      const enabled =
        "serviceWorker" in navigator &&
        "PushManager" in window &&
        "Notification" in window;
      const reg = enabled
        ? await navigator.serviceWorker.getRegistration("/dashboard/")
        : null;
      const sub = await reg?.pushManager.getSubscription();
      const state = await channels({ endpoint: sub?.endpoint });
      if (mounted) {
        support(enabled);
        set(state);
      }
    }
    read().catch(() => message("Reminder settings unavailable."));
    return () => {
      mounted = false;
    };
  }, []);
  function change(push: boolean) {
    if (!prefs) return;
    message("");
    start(async () => {
      try {
        if (!push) {
          set(await channels({ email: !prefs.email }));
          return;
        }
        if (
          !prefs.push &&
          (await Notification.requestPermission()) !== "granted"
        ) {
          message("Enable notifications in your browser settings first.");
          return;
        }
        await navigator.serviceWorker.register("/reminders.js", {
          scope: "/dashboard/",
        });
        const reg = await navigator.serviceWorker.ready;
        const sub = await reg.pushManager.getSubscription();
        if (prefs.push) {
          if (sub) {
            set(await channels({ endpoint: sub.endpoint, push: false }));
            await sub.unsubscribe();
          }
          return;
        }
        const device =
          sub ??
          (await reg.pushManager.subscribe({
            userVisibleOnly: true,
            applicationServerKey: prefs.key,
          }));
        set(await channels({ endpoint: device.endpoint, push: true }));
      } catch {
        message(
          "Could not save this preference. Check your connection and device permissions.",
        );
      }
    });
  }
  return (
    <>
      <Switch
        label="Schedule emails"
        description={
          prefs?.available
            ? "Email me when my chosen reminders are due."
            : "Email reminders are currently unavailable."
        }
        disabled={busy || (!prefs?.email && !prefs?.available)}
        checked={!!prefs?.email}
        toggle={() => change(false)}
      />
      <Switch
        label="Notify me on this device"
        description={
          !supported
            ? "Requires a supported browser or installed app."
            : !prefs?.key
              ? "Push reminders are currently unavailable."
              : "Show a private alert for reminders in My schedule."
        }
        checked={!!prefs?.push}
        disabled={busy || !supported || (!prefs?.push && !prefs?.key)}
        toggle={() => change(true)}
      />
      {note && <p role="status">{note}</p>}
    </>
  );
}
