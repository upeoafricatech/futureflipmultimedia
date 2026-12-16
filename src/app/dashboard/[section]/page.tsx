import { MemberSchedule } from "../member-schedule";
import { MemberHelp } from "../member-help";
import { MediaPage } from "../_media/page-content";
import { notFound, redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";

export default async function Section({
  params,
}: {
  params: Promise<{ section: string }>;
}) {
  const { section } = await params;
  if (section === "support") redirect("/dashboard/votes?tab=history");
  if (section === "schedule") return <MemberSchedule />;
  if (section === "music") redirect("/dashboard/watch");
  if (section === "watch" || section === "library")
    return <MediaPage section={section} />;
  if (section !== "help") notFound();
  await requireUser("/dashboard/help");
  return <MemberHelp />;
}
