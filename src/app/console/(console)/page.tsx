import { canReview } from "./payments/data";
import { CalendarDays, Plus, Receipt, Inbox } from "lucide-react";
import { AdminBtn } from "@/components/admin/ui";
import { ActivityChart } from "@/components/admin/overview/ActivityChart";
import { KpiCard } from "@/components/admin/overview/KpiCard";
import {
  AttentionCard,
  AudienceCard,
  PublishingCard,
  RecentEnquiriesCard,
  QuickActions,
  UpcomingEventsCard,
} from "@/components/admin/overview/cards";
import { getStaff } from "@/lib/cms";
import { redirect } from "next/navigation";
import { getOverview } from "@/lib/desk";

const TZ = "Africa/Freetown";

function heading(fullName: string | undefined) {
  const now = new Date();
  const hour = Number(
    new Intl.DateTimeFormat("en-GB", {
      timeZone: TZ,
      hour: "numeric",
      hourCycle: "h23",
    }).format(now),
  );
  const part =
    hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  const first = fullName?.trim().split(/\s+/)[0];
  return {
    greeting: first ? `${part}, ${first}` : part,
    date: new Intl.DateTimeFormat("en-GB", {
      timeZone: TZ,
      weekday: "long",
      day: "numeric",
      month: "long",
    }).format(now),
  };
}

export default async function ConsoleOverviewPage() {
  const profile = await getStaff();
  if (!profile) redirect("/console/login");
  const [data, reviewer] = await Promise.all([getOverview(), canReview()]);
  if (!data)
    return (
      <div
        role="alert"
        className="rounded-[5px] border border-line bg-white p-5"
      >
        Overview unavailable.{" "}
        <a className="underline" href="?retry=1">
          Retry
        </a>
      </div>
    );
  const { greeting, date } = heading(profile.full_name);
  const canEdit = profile.role !== "sales";
  const last14 = data.series.slice(-14);

  return (
    <div className="min-w-0 space-y-4">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <h1 className="font-display text-2xl font-semibold text-ink-900">
            {greeting}
          </h1>
          <p className="text-sm text-muted">{date}</p>
        </div>

        <AdminBtn
          href={canEdit ? "/console/insights/new" : "/console/leads"}
          icon={canEdit ? <Plus aria-hidden /> : <Inbox aria-hidden />}
        >
          {canEdit ? "New article" : "Enquiries"}
        </AdminBtn>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <KpiCard
          label="Verified members"
          value={data.audience.active}
          trend={
            data.series.slice(-7).reduce((n, p) => n + p.signups, 0) +
            " new in 7 days"
          }
          href="#audience"
          series={last14.map((p) => p.signups)}
        />
        <KpiCard
          label="New enquiries"
          value={data.unread}
          trend="Awaiting reply"
          href="/console/leads?filter=new"
          series={last14.map((p) => p.enquiries)}
        />
        <KpiCard
          label="Pending payments"
          value={reviewer ? data.pending : "Restricted"}
          trend={
            reviewer ? "Manual payments to review" : "Restricted to reviewers"
          }
          href={reviewer ? "/console/payments?status=review" : "/console"}
          icon={<Receipt className="size-4" />}
        />
        <KpiCard
          label="Upcoming events"
          value={data.eventCount}
          trend={
            data.upcoming[0]
              ? new Date(data.upcoming[0].starts_at).toLocaleDateString(
                  "en-GB",
                  { timeZone: TZ, day: "numeric", month: "short" },
                )
              : "None scheduled"
          }
          href="/console/events"
          icon={<CalendarDays className="size-4" />}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <ActivityChart series={data.series} editor={!!data.queues} />
        <AudienceCard audience={data.audience} />
      </div>

      {data.queues && (
        <section
          aria-label="Programme tasks"
          className="grid gap-3 sm:grid-cols-3"
        >
          {(
            [
              ["auditions", "Applications to review", "auditions"],
              ["certificates", "Certificates to issue", "certificates"],
              ["results", "Rounds awaiting results", "voting"],
            ] as const
          ).map(([key, title, path]) => (
            <a
              key={key}
              href={"/console/" + path}
              className="flex items-center justify-between gap-3 rounded-lg border border-line bg-white p-4 text-sm font-medium hover:border-brand-500"
            >
              {title}
              <strong className="rounded-lg bg-surface-2 px-3 py-1 text-xl text-brand-600">
                {data.queues![key]}
              </strong>
            </a>
          ))}
        </section>
      )}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        <UpcomingEventsCard events={data.upcoming} />
        <RecentEnquiriesCard leads={data.recentLeads} />
        <QuickActions
          shortcuts={profile.shortcuts}
          canEdit={canEdit}
          className="order-first md:order-none md:col-span-2 xl:col-span-1"
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <AttentionCard
          queue={data.queue}
          total={data.queueTotal}
          className="lg:col-span-2"
        />
        <PublishingCard published={data.published} drafts={data.drafts} />
      </div>
    </div>
  );
}
