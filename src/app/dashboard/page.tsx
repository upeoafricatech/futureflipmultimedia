import type { Metadata } from "next";
import { EmptyPanel } from "@/components/dashboard/empty-panel";
import { getOwnProfile, getUserRoles, requireUser } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Dashboard",
};

export default async function DashboardPage() {
  await requireUser("/dashboard");
  const [roles, profile] = await Promise.all([
    getUserRoles(),
    getOwnProfile(),
  ]);

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <h1 className="font-display text-4xl text-night">Dashboard</h1>
        <p className="text-base text-night/70">
          {profile?.fullName
            ? `${profile.fullName}, your classes, votes and payments will show here.`
            : "Your classes, votes and payments will show here."}
        </p>
      </header>

      {profile?.suspended ? (
        <EmptyPanel
          title="Account suspended"
          status="Suspended"
          description="Voting stays closed while this account is suspended."
        />
      ) : null}

      <div className="grid gap-4 md:grid-cols-2">
        <EmptyPanel
          title="Next class"
          description="When you have a class, the countdown and join button will show here."
        />
        <EmptyPanel
          title="Open voting"
          description="Open rounds will show here. There is nothing to vote on yet."
        />
        <EmptyPanel
          title="Registration"
          description="Pending, confirmed, waitlisted and cancelled registrations will show here."
        />
        <EmptyPanel
          title="Payment"
          description="Payment status will show here. Class fees stay TBA until a fee is set."
        />
      </div>

      <section className="rounded-[var(--radius-media)] border border-night/10 bg-white p-5">
        <h2 className="font-display text-[32px] leading-none text-night">
          Your roles
        </h2>
        <p className="mt-3 text-base text-night/70">
          {roles.length > 0
            ? roles.join(", ")
            : "No role is on this account yet."}
        </p>
      </section>
    </div>
  );
}
