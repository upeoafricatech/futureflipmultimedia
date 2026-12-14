import type { Metadata } from "next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { EmailSignInForm } from "@/components/auth/email-auth-forms";
import { AuthShell } from "@/components/auth/auth-shell";
import { GoogleAuthOption } from "@/components/auth/google-auth-option";
import { CopyPageLink } from "./copy-page-link";
import { memberOrigin } from "@/lib/member-origin";
import { getClaims, isGoogleSignInConfigured, safeNextPath } from "@/lib/auth";
import { classFromNext } from "@/content/masterclass";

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
  oauth: "Could not sign in with Google. Try again.",
  challenge: "Complete the security check and try again.",
  member_access: "This account cannot open the member area.",
  forbidden: "This account cannot open the staff console.",
};

function firstParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

async function loginPageUrl(next: string) {
  const path = `/login?next=${encodeURIComponent(next)}`;
  try {
    const site = await memberOrigin();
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
    method?: string | string[];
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
  const googleSelected = googleReady && firstParam(params.method) === "google";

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
          <CopyPageLink url={await loginPageUrl(next)} />
        </section>
      ) : googleSelected ? (
        <GoogleAuthOption
          entry="login"
          next={next}
          enabled={googleReady}
          selected
        />
      ) : (
        <div className="space-y-6">
          <EmailSignInForm next={next} variant="pl" />
          <GoogleAuthOption entry="login" next={next} enabled={googleReady} />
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
