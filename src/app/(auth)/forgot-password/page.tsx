import type { Metadata } from "next";
import Link from "next/link";
import { ForgotPasswordForm } from "@/components/auth/email-auth-forms";
import { AuthShell } from "@/components/auth/auth-shell";
import { safeNextPath } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Forgot password",
};

function firstParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function ForgotPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; next?: string | string[] }>;
}) {
  const params = await searchParams;
  const next = safeNextPath(firstParam(params.next));

  return (
    <AuthShell
      mode="signin"
      next={next}
      title="Forgot password"
      subtitle={
        params.error === "expired"
          ? "That reset link expired or was opened in a different browser. Request another email below."
          : undefined
      }
    >
      <ForgotPasswordForm next={next} />
      <p className="mt-6 text-sm">
        <Link
          href={`/login?next=${encodeURIComponent(next)}`}
          className="text-paper underline"
        >
          Back to sign in
        </Link>
      </p>
    </AuthShell>
  );
}
