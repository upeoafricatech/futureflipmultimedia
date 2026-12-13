import { notFound } from "next/navigation";
import { MEMBER_GROUPS } from "@/components/admin/shell/nav";
import { requireUser, getOwnProfile } from "@/lib/auth";

const planned = new Set([
  "schedule",
  "notifications",
  "music",
  "library",
  "classes",
  "certificates",
  "support",
  "payments",
  "profile",
  "help",
]);

export default async function Section({
  params,
}: {
  params: Promise<{ section: string }>;
}) {
  const { section } = await params;
  if (!planned.has(section)) notFound();
  const user = await requireUser("/dashboard/" + section);
  const profile = await getOwnProfile();
  const page = MEMBER_GROUPS.flatMap((group) => group.items).find(
    (item) => item.href === "/dashboard/" + section,
  );
  if (!page) notFound();
  return (
    <main className="space-y-4">
      <h1 className="text-3xl font-semibold">{page.label}</h1>
      {section === "profile" ? (
        <div className="space-y-2 break-words">
          <p>{profile?.fullName}</p>
          <p>{user.email}</p>
        </div>
      ) : section === "help" ? (
        <a href="/contact" className="underline">
          Contact FutureFlip
        </a>
      ) : (
        <p className="text-body">This part of your account is coming soon</p>
      )}
      {section === "classes" && (
        <a className="inline-block underline" href="/masterclass">
          Explore masterclasses
        </a>
      )}
    </main>
  );
}
