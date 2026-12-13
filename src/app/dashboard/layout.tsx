import { memberTickets } from "@/lib/member-tickets";
import { eventInbox } from "@/lib/events";
import { AdminShell } from "@/components/admin/AdminShell";
import { requireUser } from "@/lib/auth";

export const metadata = {
  title: "My FutureFlip",
  robots: { index: false, follow: false },
};
export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireUser("/dashboard");
  const [notifications, tickets] = await Promise.all([
    eventInbox(user.sub).catch(() => []),
    memberTickets(user.sub).catch(() => []),
  ]);
  const active = tickets.filter((t) => t.active);
  const ends = active.flatMap((t) =>
    t.event.ends_at ? [Date.parse(t.event.ends_at)] : [],
  );
  return (
    <AdminShell
      ticketCount={active.length}
      nextExpiry={ends.length ? Math.min(...ends) : undefined}
      eventCount={notifications.filter((e) => e.unread).length}
    >
      {children}
    </AdminShell>
  );
}
