import { memberUpdates, reminderInbox } from "./schedule-data";
import { paymentInbox } from "@/lib/payment-inbox";

import { memberName } from "./member-name";
import { memberTickets } from "@/lib/member-tickets";
import { eventInbox } from "@/lib/events";
import { getOwnProfile, requireUser } from "@/lib/auth";
import { MemberShell } from "./member-shell";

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
  const [profile, notifications, tickets, updates, payments, reminders] =
    await Promise.all([
      getOwnProfile(),
      eventInbox(user.sub).catch(() => null),
      memberTickets(user.sub).catch(() => null),
      memberUpdates(user.sub),
      paymentInbox().catch(() => null),
      reminderInbox(user.sub),
    ]);
  const active = tickets?.filter((t) => t.active);
  const ends = (active ?? []).flatMap((t) =>
    t.event.ends_at ? [Date.parse(t.event.ends_at)] : [],
  );
  if (reminders?.next) ends.push(reminders.next);
  return (
    <MemberShell
      photo={profile?.photo}
      name={
        memberName(profile?.fullName, user.user_metadata) ||
        user.email ||
        "Member"
      }
      unread={
        [
          ...(notifications ?? []),
          ...(updates ?? []),
          ...(payments ?? []),
          ...(reminders?.due ?? []),
        ].filter((e) => e.unread).length
      }
      tickets={active?.length}
      expiry={ends?.length ? Math.min(...ends) : undefined}
    >
      {children}
    </MemberShell>
  );
}
