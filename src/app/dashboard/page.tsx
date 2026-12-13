import Link from "next/link";
import type { Metadata } from "next";
import { masterclassTopic } from "@/content/masterclass";
import { getOwnProfile, requireUser } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Dashboard",
};

function firstParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ class?: string | string[] }>;
}) {
  const selected = masterclassTopic(firstParam((await searchParams).class));
  await requireUser(
    selected ? `/dashboard?class=${selected.slug}` : "/dashboard",
  );
  const profile = await getOwnProfile();
  return (
    <main className="space-y-7">
      <h1 className="text-3xl font-semibold">
        Welcome{profile?.fullName && ", " + profile.fullName}
      </h1>
      {profile?.suspended && (
        <p role="alert">
          Your account is suspended. Contact FutureFlip for help.
        </p>
      )}
      <section className="space-y-4 bg-studio p-6 text-paper sm:p-10">
        <h2 className="text-3xl">
          {selected?.title ?? "The Skills Advantage Masterclass"}
        </h2>
        <p className="max-w-xl">
          {selected?.gain ??
            "Explore camera work, editing and live production with Mamud Jalloh."}
        </p>
        <a
          href="/masterclass"
          className="inline-flex rounded-full bg-mic-gold px-5 py-3 font-medium text-night"
        >
          Explore masterclasses
        </a>
      </section>
      <div className="flex flex-wrap gap-6 font-medium underline underline-offset-4">
        <a href="/watch">Watch performances</a>
        <Link href="/vote">Explore voting</Link>
        <a href="https://www.futureflipmultimedia.com">FutureFlip home</a>
      </div>
    </main>
  );
}
