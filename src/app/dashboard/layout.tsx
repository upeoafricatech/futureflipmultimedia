import { AdminShell } from "@/components/admin/AdminShell";
import { requireUser } from "@/lib/auth";

export const metadata = {
  title: "My FutureFlip",
  robots: { index: false, follow: false },
};
export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireUser("/dashboard");
  return <AdminShell>{children}</AdminShell>;
}
