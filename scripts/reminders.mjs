// Run once from cron, or run continuously with --watch. Never follow redirects with worker credentials.
import { writeFile } from "node:fs/promises";
import { setTimeout as sleep } from "node:timers/promises";
const { REMINDER_ORIGIN, REMINDER_SECRET } = process.env;
if (!REMINDER_ORIGIN || !REMINDER_SECRET || REMINDER_SECRET.length < 32)
  throw new Error("Set REMINDER_ORIGIN and a strong REMINDER_SECRET.");
const origin = new URL(REMINDER_ORIGIN);
if (
  origin.username ||
  origin.password ||
  (origin.protocol !== "https:" &&
    !(
      origin.protocol === "http:" &&
      (["localhost", "127.0.0.1"].includes(origin.hostname) ||
        origin.origin === "http://web:3000")
    ))
)
  throw new Error("Use an HTTPS origin or a local test server.");
const watch = process.argv.includes("--watch");
do {
  try {
    const response = await fetch(new URL("/api/reminders", origin), {
      method: "POST",
      headers: { Authorization: "Bearer " + REMINDER_SECRET },
      redirect: "error",
      signal: AbortSignal.timeout(45000),
    });
    if (!response.ok) throw new Error("Worker HTTP " + response.status);
    const { processed, failed } = await response.json();
    if (!Number.isInteger(processed) || failed !== 0)
      throw new Error("Unhealthy response");
    if (process.env.REMINDER_HEARTBEAT)
      await writeFile(process.env.REMINDER_HEARTBEAT, "ok");
    console.log(new Date().toISOString(), { processed, failed });
  } catch {
    console.error(
      "Reminder request failed. Check the worker and delivery configuration.",
    );
    if (!watch) process.exitCode = 1;
  }
  if (watch) await sleep(60000);
} while (watch);
