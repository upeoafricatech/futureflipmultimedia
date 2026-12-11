import Link from "next/link";
import { isStaff, type AppRole } from "@/lib/auth";
import { getAdminOrigin } from "@/lib/env";
import { SideNav } from "@/components/dashboard/side-nav";

const memberLinks = [
  { href: "/dashboard", label: "Overview" },
  { href: "/dashboard/classes", label: "Classes" },
  { href: "/dashboard/votes", label: "Votes" },
  { href: "/dashboard/certificates", label: "Certificates" },
  { href: "/dashboard/profile", label: "Profile" },
] as const;

export function DashboardShell({
  roles,
  children,
}: {
  roles: readonly AppRole[];
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-dvh bg-paper text-night">
      <div className="mx-auto grid min-h-dvh max-w-[1400px] md:grid-cols-[240px_minmax(0,1fr)]">
        <aside className="bg-night p-5 text-paper md:min-h-dvh">
          <p className="font-display text-[32px] leading-none">FutureFlip</p>
          <p className="mt-2 text-base text-muted">Member area</p>
          <p className="mt-4 text-base text-paper">
            {roles.length > 0 ? roles.join(", ") : "No role yet"}
          </p>
          <SideNav links={memberLinks} label="Dashboard" />
          {isStaff(roles) ? (
            <Link
              href={getAdminOrigin() ? `${getAdminOrigin()}/admin` : "/admin"}
              className="mt-4 flex min-h-11 items-center rounded-[var(--radius-control)] bg-mic-gold px-3 text-base font-semibold text-night"
            >
              Admin console
            </Link>
          ) : null}
        </aside>
        <div className="p-5 md:p-8">
          <main>{children}</main>
        </div>
      </div>
    </div>
  );
}
