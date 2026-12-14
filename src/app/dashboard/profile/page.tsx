import { getOwnProfile, requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { memberName } from "../member-name";
import { interestList } from "./schema";
import { ProfileSettings } from "./settings";

export const metadata = {
  title: "My profile",
  description:
    "Edit your FutureFlip profile, preferences and account security.",
};

export default async function ProfilePage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const { tab } = await searchParams;
  const initialTab =
    tab === "preferences"
      ? "Preferences"
      : tab === "account"
        ? "Account"
        : "Profile";
  const user = await requireUser("/dashboard/profile");
  const db = await createClient();
  const [profile, updates, sessions] = await Promise.all([
    getOwnProfile(),
    db.rpc("current_email_updates"),
    db.rpc("member_sessions"),
  ]);
  if (!profile) throw new Error("Member profile unavailable");
  return (
    <ProfileSettings
      key={initialTab}
      initialTab={initialTab}
      profile={{
        name: memberName(profile.fullName, user.user_metadata) ?? "",
        email: user.email ?? "",
        photo: profile.photo,
        phone: profile.phone ?? "",
        district: profile.district ?? "",
        interests:
          interestList.safeParse(user.user_metadata?.member_interests).data ??
          [],
        sessions:
          sessions.data?.map((row) => ({
            id: row.session_id,
            label: deviceLabel(row.device),
            current: row.current_device,
            last: row.last_active,
          })) ?? null,
        subscribed: updates.error ? null : updates.data,
      }}
    />
  );
}

function deviceLabel(ua: string) {
  const os = /iPhone/.test(ua)
    ? "iPhone"
    : /iPad/.test(ua)
      ? "iPad"
      : /Android/.test(ua)
        ? "Android"
        : /Windows/.test(ua)
          ? "Windows"
          : /Macintosh/.test(ua)
            ? "macOS"
            : /Linux/.test(ua)
              ? "Linux"
              : "";
  const browser = /Edg/.test(ua)
    ? "Edge"
    : /Firefox|FxiOS/.test(ua)
      ? "Firefox"
      : /Chrome|CriOS/.test(ua)
        ? "Chrome"
        : /Safari/.test(ua)
          ? "Safari"
          : "";
  return (
    [browser, os].filter(Boolean).join(" on ") || "Browser details unavailable"
  );
}
