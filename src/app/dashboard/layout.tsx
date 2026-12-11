import { DashboardShell } from "@/components/dashboard/shell";
import { getUserRoles, requireUser } from "@/lib/auth";

export default async function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  await requireUser("/dashboard");
  const roles = await getUserRoles();

  return <DashboardShell roles={roles}>{children}</DashboardShell>;
}
