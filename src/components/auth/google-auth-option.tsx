import Link from "next/link";
import { startGoogleSignIn } from "@/app/(auth)/login/actions";
import { authGoogleButtonClass } from "@/components/auth/auth-shell";
import { GoogleIcon } from "@/components/icons/google";
import { FormChallenge } from "@/components/security/TurnstileField";

export function GoogleAuthOption({
  entry,
  next,
  enabled,
  selected = false,
}: {
  entry: "login" | "signup";
  next: string;
  enabled: boolean;
  selected?: boolean;
}) {
  const label = entry === "login" ? "Sign in with Google" : "Join with Google";
  const emailUrl = `/${entry}?next=${encodeURIComponent(next)}`;

  if (!enabled || !selected) {
    return (
      <>
        <div className="flex items-center gap-3 text-sm text-muted">
          <span className="h-px flex-1 bg-paper/15" />
          Or
          <span className="h-px flex-1 bg-paper/15" />
        </div>
        {enabled ? (
          <Link
            href={`${emailUrl}&method=google`}
            className={authGoogleButtonClass}
          >
            <GoogleIcon className="h-5 w-5" />
            {label}
          </Link>
        ) : (
          <button type="button" className={authGoogleButtonClass} disabled>
            <GoogleIcon className="h-5 w-5" />
            {label}
          </button>
        )}
      </>
    );
  }

  return (
    <div className="space-y-3">
      <form action={startGoogleSignIn.bind(null, entry)} className="space-y-3">
        <FormChallenge action="google" theme="dark" />
        <input type="hidden" name="next" value={next} />
        <button type="submit" className={authGoogleButtonClass}>
          <GoogleIcon className="h-5 w-5" />
          {label}
        </button>
      </form>
      <Link
        href={emailUrl}
        className="inline-flex min-h-11 items-center text-sm text-paper underline underline-offset-4"
      >
        Use email instead
      </Link>
    </div>
  );
}
