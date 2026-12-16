import { canReview, loadPayments } from "@/app/console/(console)/payments/data";
import { createClient } from "@/lib/console-supabase/server";
import { z } from "zod";
import { services as serviceCatalog } from "@/lib/services";

import type { Lead } from "@/lib/cms";

const HOUR = 60 * 60 * 1000;

const TZ = "Africa/Freetown";

export function hoursAgo(iso: string) {
  return (Date.now() - new Date(iso).getTime()) / HOUR;
}

export function relativeAge(iso: string) {
  const h = hoursAgo(iso);
  if (h < 1) return `${Math.max(1, Math.round(h * 60))}m`;
  if (h < 24) return `${Math.round(h)}h`;
  return `${Math.round(h / 24)}d`;
}

export function slaBreached(
  lead: Pick<Lead, "status" | "created_at" | "updated_at">,
  hours = 24,
) {
  if (lead.status !== "new" && lead.status !== "contacted") return false;
  const from = lead.status === "new" ? lead.created_at : lead.updated_at;
  return hoursAgo(from) >= hours;
}

export type DeskBadges = {
  inbox: number;
  money: number;
  reviewer: boolean;
  invoices: number;
  notices: number;
};

export async function getDeskBadges(): Promise<DeskBadges> {
  const supabase = await createClient();
  const [inbox, submissions, unpaidInvoices, notices] = await Promise.all([
    supabase
      .from("leads")
      .select("id", { count: "exact", head: true })
      .eq("status", "new"),
    supabase.rpc("payment_queue_count"),
    supabase
      .from("invoices")
      .select("id", { count: "exact", head: true })
      .in("status", ["draft", "sent"]),
    supabase
      .from("notifications")
      .select("id", { count: "exact", head: true })
      .is("read_at", null),
  ]);
  return {
    inbox: inbox.count ?? 0,
    money: submissions.data ?? 0,
    reviewer: submissions.data != null,
    invoices: unpaidInvoices.count ?? 0,
    notices: notices.count ?? 0,
  };
}

export function serviceLabel(slugs: string[]) {
  if (!slugs.length) return "General enquiry";
  const first =
    serviceCatalog.find((s) => s.slug === slugs[0])?.title ?? slugs[0];
  return slugs.length > 1 ? `${first} +${slugs.length - 1}` : first;
}

const count = z.number().int().nonnegative();
const activitySchema = z.object({
  active: count,
  pending: count,
  suspended: count,
  subscribers: count,
  queues: z
    .object({ certificates: count, auditions: count, results: count })
    .nullable(),
  series: z
    .array(
      z.object({
        day: z.iso.date(),
        signups: count.default(0),
        enquiries: count.default(0),
        tickets: count.default(0),
        guestTickets: count.default(0),
        admissions: count.default(0),
        votes: count.default(0),
        enrolments: count.default(0),
        completions: count.default(0),
        applications: count.default(0),
      }),
    )
    .length(60),
});
const dayLabel = new Intl.DateTimeFormat("en-GB", {
  timeZone: TZ,
  day: "numeric",
  month: "short",
});

export async function getOverview() {
  const db = await createClient();
  const now = new Date();
  const iso = now.toISOString();
  const start = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1),
  ).toISOString();
  const [
    activity,
    events,
    leads,
    unread,
    pending,
    news,
    videos,
    liveEvents,
    articlesDrafts,
    videoDrafts,
    eventDrafts,
  ] = await Promise.all([
    db.rpc("operational_report"),
    db
      .from("events")
      .select("id,title,mode,starts_at,venue,capacity,published_at", {
        count: "exact",
      })
      .is("deleted_at", null)
      .lte("published_at", iso)
      .eq("cancelled", false)
      .gte("starts_at", iso)
      .order("starts_at")
      .limit(3),
    db
      .from("leads")
      .select("id,name,company,services,status,created_at")
      .order("created_at", { ascending: false })
      .limit(4),
    db
      .from("leads")
      .select("id,name,created_at,services", { count: "exact" })
      .eq("status", "new")
      .order("created_at")
      .limit(3),
    (async () => {
      if (!(await canReview())) return { data: [], count: 0, error: null };
      const payments = await loadPayments({ status: "review" }, 1);
      return {
        data: payments?.rows.slice(0, 3) ?? [],
        count: payments?.count ?? 0,
        error: payments ? null : true,
      };
    })(),
    db
      .from("articles")
      .select("id", { count: "exact", head: true })
      .is("deleted_at", null)
      .gte("published_at", start)
      .lte("published_at", iso),
    db
      .from("videos")
      .select("id", { count: "exact", head: true })
      .is("deleted_at", null)
      .gte("published_at", start)
      .lte("published_at", iso),
    db
      .from("events")
      .select("id", { count: "exact", head: true })
      .is("deleted_at", null)
      .gte("published_at", start)
      .lte("published_at", iso),
    db
      .from("articles")
      .select("id,title,updated_at")
      .is("deleted_at", null)
      .is("published_at", null)
      .order("updated_at", { ascending: false })
      .limit(3),
    db
      .from("videos")
      .select("id,title,updated_at")
      .is("deleted_at", null)
      .is("published_at", null)
      .order("updated_at", { ascending: false })
      .limit(3),
    db
      .from("events")
      .select("id,title,updated_at")
      .is("deleted_at", null)
      .is("published_at", null)
      .order("updated_at", { ascending: false })
      .limit(3),
  ]);
  const parsed = activitySchema.safeParse(activity.data);
  if (
    !parsed.success ||
    [
      activity,
      events,
      leads,
      unread,
      pending,
      news,
      videos,
      liveEvents,
      articlesDrafts,
      videoDrafts,
      eventDrafts,
    ].some((r) => r.error)
  )
    return null;
  const { series, queues, ...audience } = parsed.data;
  const upcoming = (events.data ?? []).filter(
    (e): e is typeof e & { starts_at: string } => !!e.starts_at,
  );
  const stats = upcoming.length
    ? await db
        .from("event_ticket_stats")
        .select("event_id,sold")
        .in(
          "event_id",
          upcoming.map((e) => e.id),
        )
    : { data: [], error: null };
  if (stats.error) return null;
  const published = [
    { label: "News", href: "/console/insights", count: news.count ?? 0 },
    { label: "Videos", href: "/console/videos", count: videos.count ?? 0 },
    { label: "Events", href: "/console/events", count: liveEvents.count ?? 0 },
  ];
  const drafts = [articlesDrafts, videoDrafts, eventDrafts]
    .flatMap(({ data }, i) =>
      (data ?? []).map((d) => ({
        ...d,
        kind: published[i].label,
        href: published[i].href + "/" + d.id,
      })),
    )
    .sort((a, b) => Date.parse(b.updated_at) - Date.parse(a.updated_at))
    .slice(0, 3);
  const queue = [
    ...(unread.data ?? []).map((l) => ({
      kind: "enquiry" as const,
      id: l.id,
      who: l.name,
      what: serviceLabel(l.services),
      when: l.created_at,
      href: "/console/leads/" + l.id,
      action: "Review",
    })),
    ...(pending.data ?? []).map((o) => ({
      kind: "payment" as const,
      id: o.code,
      who: o.customer || o.email || o.code,
      what: o.title,
      when: o.created,
      href: "/console/payments?code=" + o.code,
      action: "Review",
    })),
  ].sort((a, b) => Date.parse(a.when) - Date.parse(b.when));
  return {
    queues,
    audience,
    series: series.map((p) => ({
      ...p,
      label: dayLabel.format(new Date(p.day)),
    })),
    drafts,
    published,
    queue,
    queueTotal: (unread.count ?? 0) + (pending.count ?? 0),
    pending: pending.count ?? 0,
    unread: unread.count ?? 0,
    eventCount: events.count ?? 0,
    upcoming: upcoming.map((e) => ({
      ...e,
      published:
        !!e.published_at && Date.parse(e.published_at) <= now.getTime(),
      sold: (stats.data ?? [])
        .filter((t) => t.event_id === e.id)
        .reduce((sum, t) => sum + (t.sold ?? 0), 0),
    })),
    recentLeads: (leads.data ?? []).map((l) => ({
      ...l,
      service: serviceLabel(l.services),
    })),
  };
}
export type Overview = NonNullable<Awaited<ReturnType<typeof getOverview>>>;
export type DayPoint = Overview["series"][number];
export type QueueItem = Overview["queue"][number];
export type RecentLead = Overview["recentLeads"][number];
export type DraftItem = Overview["drafts"][number];
export type UpcomingEvent = Overview["upcoming"][number];
