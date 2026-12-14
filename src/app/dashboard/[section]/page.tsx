import { MemberSchedule } from "../member-schedule";
import { MemberHelp } from "../member-help";
import { MediaPage } from "../_media/page-content";
import { notFound, redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";

const sections = new Map(
  Object.entries({
    certificates: "Certificates",
    support: "My support",
    help: "Help",
  }),
);
export default async function Section({
  params,
}: {
  params: Promise<{ section: string }>;
}) {
  const { section } = await params;
  if (section === "schedule") return <MemberSchedule />;
  if (section === "music") redirect("/dashboard/watch");
  if (section === "watch" || section === "library")
    return <MediaPage section={section} />;
  const title = sections.get(section);
  if (!title) notFound();
  await requireUser("/dashboard/" + section);

  if (section === "help") return <MemberHelp />;
  return (
    <section className="space-y-4">
      <h1 className="text-3xl font-semibold">{title}</h1>
      <p className="text-body">This part of your account is coming soon</p>
    </section>
  );
}
