import Link from "next/link";
import type { AppRole } from "@/lib/auth";
import { adminLinksForRoles } from "@/components/admin/nav";
import { SideNav } from "@/components/admin/side-nav";

export function AdminShell({
  roles,
  children,
}: {
  roles: readonly AppRole[];
  children: React.ReactNode;
}) {
  const links = adminLinksForRoles(roles);

  return (
    <div className="min-h-dvh bg-paper text-night">
      <div className="mx-auto grid min-h-dvh max-w-[1500px] md:grid-cols-[260px_minmax(0,1fr)]">
        <aside className="bg-night p-5 text-paper md:min-h-dvh">
          <p className="font-display text-[32px] leading-none">Admin</p>
          <p className="mt-2 text-base text-muted">FutureFlip console</p>
          <p className="mt-4 text-base text-paper">{roles.join(", ")}</p>
          <SideNav links={links} label="Admin" />
          <Link
            href="/dashboard"
            className="mt-6 flex min-h-11 items-center px-3 text-base text-mic-gold"
          >
            Back to member area
          </Link>
        </aside>
        <div className="p-5 md:p-8">
          <main>{children}</main>
        </div>
      </div>
    </div>
  );
}
