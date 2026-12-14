import { learningInbox } from "@/lib/learning-inbox";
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
  const [profile, notifications, tickets, updates] = await Promise.all([
    getOwnProfile(),
    eventInbox(user.sub).catch(() => null),
    memberTickets(user.sub).catch(() => null),
    learningInbox().catch(() => null),
  ]);
  const active = tickets?.filter((t) => t.active);
  const ends = active?.flatMap((t) =>
    t.event.ends_at ? [Date.parse(t.event.ends_at)] : [],
  );
  return (
    <MemberShell
      photo={profile?.photo}
      name={
        memberName(profile?.fullName, user.user_metadata) ||
        user.email ||
        "Member"
      }
      unread={
        [...(notifications ?? []), ...(updates ?? [])].filter((e) => e.unread)
          .length
      }
      tickets={active?.length}
      expiry={ends?.length ? Math.min(...ends) : undefined}
    >
      {children}
    </MemberShell>
  );
}
