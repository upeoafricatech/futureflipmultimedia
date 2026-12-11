import type { AppRole } from "@/lib/auth";

export type AdminNavLink = {
  href: string;
  label: string;
  roles: readonly AppRole[];
};

/** Visibility follows PRD section 11. The layout still requires a staff role first. */
export const adminNavLinks: readonly AdminNavLink[] = [
  { href: "/admin", label: "Overview", roles: ["admin", "editor"] },
  { href: "/admin/site", label: "Site", roles: ["admin", "editor"] },
  { href: "/admin/news", label: "News", roles: ["admin", "editor"] },
  { href: "/admin/media", label: "Media", roles: ["admin", "editor"] },
  { href: "/admin/gallery", label: "Gallery", roles: ["admin", "editor"] },
  { href: "/admin/seasons", label: "Seasons", roles: ["admin", "editor"] },
  { href: "/admin/contestants", label: "Contestants", roles: ["admin", "editor"] },
  { href: "/admin/voting", label: "Voting", roles: ["admin"] },
  { href: "/admin/classes", label: "Classes", roles: ["admin", "instructor"] },
  { href: "/admin/enrollments", label: "Enrollments", roles: ["admin"] },
  { href: "/admin/payments", label: "Payments", roles: ["admin"] },
  { href: "/admin/users", label: "Users", roles: ["admin"] },
  { href: "/admin/enquiries", label: "Enquiries", roles: ["admin", "editor"] },
  { href: "/admin/audit", label: "Audit", roles: ["admin"] },
];

export function adminLinksForRoles(roles: readonly AppRole[]) {
  return adminNavLinks
    .filter((link) => link.roles.some((role) => roles.includes(role)))
    .map(({ href, label }) => ({ href, label }));
}
