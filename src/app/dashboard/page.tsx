import { learningInbox } from "@/lib/learning-inbox";
import { schedule } from "@/lib/live";
import { courseList, progress, learningLink } from "@/lib/learning";
import { interestList } from "./profile/schema";
import { memberName } from "./member-name";
import { masterclassTopic } from "@/content/masterclass";
import { getOwnProfile, requireUser } from "@/lib/auth";
import { eventInbox, scheduleTime } from "@/lib/events";
import { memberTickets } from "@/lib/member-tickets";
import { createClient } from "@/lib/supabase/server";
import { publicRounds } from "@/lib/voting-server";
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
  const [
    profile,
    classes,
    registrations,
    rounds,
    votes,
    tickets,
    events,
    learning,
    live,
    updates,
  ] = await Promise.all([
    getOwnProfile(),
    db.rpc("available_classes"),
    db.from("enrollments").select("class_id,status").eq("member_id", user.sub),
    publicRounds().catch(() => null),
    db
      .from("votes")
      .select("round_id,status,contestant_id")
      .eq("voter_id", user.sub)
      .order("created_at", { ascending: false }),
    memberTickets(user.sub).catch(() => null),
    eventInbox(user.sub).catch(() => null),
    db.rpc("learning_dashboard"),
    db.rpc("live_schedule", { p_class: null, p_editor: false }),
    learningInbox().catch(() => null),
  ]);
  const resume = courseList
    .safeParse(learning.data)
    .data?.flatMap((course) => {
      const { next, remaining, done, total } = progress(course);
      const title = classes.data?.find((c) => c.id === course.id)?.title;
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
    classUnread: updates?.filter((u) => u.unread).length,
    schedule: schedule.safeParse(live.data).data,
    resume,
    now: scheduleTime(),
    topic,
    classes: classes.data,
    registrations: registrations.data,
    rounds,
    votes: votes.data,
    tickets,
    events,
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
