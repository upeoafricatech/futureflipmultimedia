import { AdminShell } from "@/components/admin/shell";
import { requireAnyRole } from "@/lib/auth";

export default async function AdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const roles = await requireAnyRole(
    ["admin", "editor", "instructor"],
    "/admin",
  );

  return <AdminShell roles={roles}>{children}</AdminShell>;
}
