import { UpdatePasswordForm } from "@/components/auth/email-auth-forms";
import { AuthShell } from "@/components/auth/auth-shell";
import { hasRecovery } from "@/lib/recovery";
import { getClaims } from "@/lib/auth";
import { redirect } from "next/navigation";

export const metadata = { title: "Reset password" };
export default async function UpdatePasswordPage() {
  const user = await getClaims();
  if (!user || !(await hasRecovery("session", user.session_id)))
    redirect("/forgot-password?error=expired");
  return (
    <AuthShell
      mode="signin"
      next="/dashboard"
      title="Choose a new password"
      subtitle="Use a strong password you haven’t used on FutureFlip before."
    >
      <UpdatePasswordForm />
    </AuthShell>
  );
}
