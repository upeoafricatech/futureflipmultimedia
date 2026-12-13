import { FormChallenge } from "@/components/security/TurnstileField";
import type { Metadata } from "next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { GoogleIcon } from "@/components/icons/google";
import { EmailSignInForm } from "@/components/auth/email-auth-forms";
import { AuthShell, authGoogleButtonClass } from "@/components/auth/auth-shell";
import { CopyPageLink } from "./copy-page-link";
import { accountOrigin } from "@/lib/env";
import { getClaims, isGoogleSignInConfigured, safeNextPath } from "@/lib/auth";
import { classFromNext } from "@/content/masterclass";
import { startGoogleSignIn } from "./actions";

export const metadata: Metadata = {
  title: "Sign in",
};

const IN_APP_BROWSER =
  /FBAN|FBAV|Instagram|TikTok|musical_ly|BytedanceWebview|; wv\)/;

const LOGIN_ERRORS: Record<string, string> = {
  confirmation: "If you just confirmed your email, sign in to continue.",
  callback:
    "This link could not sign you in. Try signing in again in the browser where you started.",
  unconfigured: "Sign-in is not fully configured on this server yet.",
  oauth:
    "Google sign-in did not start. Open this page in Chrome or Safari and try again.",
  forbidden: "This account cannot open the staff console.",
};

function firstParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function loginPageUrl(next: string) {
  const path = `/login?next=${encodeURIComponent(next)}`;
  try {
    const site = accountOrigin();
    if (site) return new URL(path, site).toString();
  } catch {
    // optional until configured
  }
  return path;
}

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{
    next?: string | string[];
    error?: string | string[];
  }>;
}) {
  const params = await searchParams;
  const next = safeNextPath(firstParam(params.next));
  const selectedClass = classFromNext(next);
  const errorCode = firstParam(params.error);
  const errorMessage =
    errorCode && Object.hasOwn(LOGIN_ERRORS, errorCode)
      ? LOGIN_ERRORS[errorCode]
      : null;

  const claims = await getClaims();
  if (claims?.sub) redirect(next);

  const headerStore = await headers();
  const inAppBrowser = IN_APP_BROWSER.test(headerStore.get("user-agent") ?? "");
  const googleReady = isGoogleSignInConfigured();

  return (
    <AuthShell
      mode="signin"
      next={next}
      title="Sign in"
      subtitle={
        selectedClass
          ? `You are joining ${selectedClass.title}. After this, that class is the first place your dashboard opens.`
          : undefined
      }
    >
      {inAppBrowser ? (
        <section className="rounded-2xl bg-pl-purple/60 p-4">
          <h2 className="text-xl font-bold text-paper">
            Open this page in Chrome or Safari
          </h2>
          <p className="mt-3 text-muted">
            Google sign-in does not run in this app&apos;s browser. Copy the
            link, open it in Chrome or Safari, then continue.
          </p>
          <CopyPageLink url={loginPageUrl(next)} />
        </section>
      ) : (
        <div className="space-y-6">
          <EmailSignInForm next={next} variant="pl" />

          <div className="flex items-center gap-3 text-sm text-muted">
            <span className="h-px flex-1 bg-paper/15" />
            Or
            <span className="h-px flex-1 bg-paper/15" />
          </div>

          {googleReady ? (
            <form action={startGoogleSignIn} className="space-y-3">
              <FormChallenge action="google" theme="dark" />
              <input type="hidden" name="next" value={next} />
              <button type="submit" className={authGoogleButtonClass}>
                <GoogleIcon className="h-5 w-5" />
                Sign in with Google
              </button>
            </form>
          ) : (
            <button type="button" className={authGoogleButtonClass} disabled>
              <GoogleIcon className="h-5 w-5 opacity-60" />
              Sign in with Google
            </button>
          )}
        </div>
      )}

      {errorMessage ? (
        <p className="mt-4 text-sm text-on-air" role="alert">
          {errorMessage}
        </p>
      ) : null}
    </AuthShell>
  );
}
