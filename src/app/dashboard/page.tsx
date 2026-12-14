import { paymentInbox } from "@/lib/payment-inbox";
import { memberUpdates, memberAgenda, reminderInbox } from "./schedule-data";

import { courseList, progress, learningLink } from "@/lib/learning";
import { interestList } from "./profile/schema";
import { memberName } from "./member-name";
import { masterclassTopic } from "@/content/masterclass";
import { getOwnProfile, requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { buildHome } from "./overview";
import { MemberHome } from "./member-home";

export const metadata = {
  title: "My home",
  description:
    "Your FutureFlip classes, voting rounds, event tickets and updates.",
};

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ class?: string | string[] }>;
}) {
  const param = (await searchParams).class;
  const topic = masterclassTopic(Array.isArray(param) ? param[0] : param);
  const user = await requireUser(
    topic ? "/dashboard?class=" + topic.slug : "/dashboard",
  );
  const db = await createClient();
  const [profile, input, learning, updates, reminders, payments] =
    await Promise.all([
      getOwnProfile(),
      memberAgenda(user.sub),
      db.rpc("learning_dashboard"),
      memberUpdates(user.sub),
      reminderInbox(user.sub),
      paymentInbox().catch(() => null),
    ]);
  const resume = courseList
    .safeParse(learning.data)
    .data?.flatMap((course) => {
      const { next, remaining, done, total } = progress(course);
      const title = input.classes?.find((c) => c.id === course.id)?.title;
      const recent = Math.max(
        0,
        ...course.lessons.map((l) => (l.updated ? Date.parse(l.updated) : 0)),
      );
      return title && remaining.length && recent && next.videoId
        ? [
            {
              recent,
              title,
              href: learningLink(course.id, next.id),
              detail:
                next.title +
                (total ? " · " + done + " of " + total + " complete" : ""),
            },
          ]
        : [];
    })
    .sort((a, b) => b.recent - a.recent)[0];
  const home = buildHome({
    ...input,
    resume,
    topic,
    classUnread:
      (payments?.filter((p) => p.unread).length ?? 0) +
      (updates?.filter((u) => u.unread).length ?? 0) +
      (reminders?.due.filter((u) => u.unread).length ?? 0),
  });
  return (
    <MemberHome
      name={memberName(profile?.fullName, user.user_metadata)}
      interests={
        interestList.safeParse(user.user_metadata?.member_interests).data
      }
      home={home}
    />
  );
}
