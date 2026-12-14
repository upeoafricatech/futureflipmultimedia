import { AuthShell } from "@/components/auth/auth-shell";
import { requireUser, safeNextPath } from "@/lib/auth";
import { Continue } from "./continue";
export const metadata = { title: "Account confirmation" };
export default async function Complete({
  searchParams,
}: {
  searchParams: Promise<{ event?: string; next?: string }>;
}) {
  const params = await searchParams;
  const reset = params.event === "reset";
  const next = safeNextPath(params.next);
  if (!reset) await requireUser(next);
  return (
    <AuthShell
      mode="signin"
      next={next}
      title={reset ? "Password updated" : "You’re signed in"}
      subtitle={
        reset
          ? "Your new password is ready. Taking you back to sign in…"
          : "Your account is verified. Taking you back to FutureFlip…"
      }
    >
      <Continue
        href={reset ? "/login?next=" + encodeURIComponent(next) : next}
        label={reset ? "Sign in now" : "Continue"}
      />
    </AuthShell>
  );
}
