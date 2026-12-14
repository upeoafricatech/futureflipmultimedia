import type { Metadata } from "next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { EmailSignUpForm } from "@/components/auth/email-auth-forms";
import { AuthShell } from "@/components/auth/auth-shell";
import { GoogleAuthOption } from "@/components/auth/google-auth-option";
import { CopyPageLink } from "../login/copy-page-link";
import { memberOrigin } from "@/lib/member-origin";
import { getClaims, isGoogleSignInConfigured, safeNextPath } from "@/lib/auth";
import { classFromNext } from "@/content/masterclass";

export const metadata: Metadata = {
  title: "Join FutureFlip",
};

const IN_APP_BROWSER =
  /FBAN|FBAV|Instagram|TikTok|musical_ly|BytedanceWebview|; wv\)/;

const SIGNUP_ERRORS: Record<string, string> = {
  callback:
    "Could not finish joining with Google. Try again in the browser where you started.",
  challenge: "Complete the security check and try again.",
  member_access: "This account cannot open the member area.",
  oauth: "Could not join with Google. Try again.",
  unconfigured:
    "Google sign-up is currently unavailable. You can still join with email.",
};

function firstParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function SignUpPage({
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
  const errorCode = firstParam(params.error);
  const errorMessage =
    errorCode && Object.hasOwn(SIGNUP_ERRORS, errorCode)
      ? SIGNUP_ERRORS[errorCode]
      : null;
  const selectedClass = classFromNext(next);
  const claims = await getClaims();
  if (claims?.sub) redirect(next);

  const headerStore = await headers();
  const inAppBrowser = IN_APP_BROWSER.test(headerStore.get("user-agent") ?? "");
  const googleReady = isGoogleSignInConfigured();
  const googleSelected = googleReady && firstParam(params.method) === "google";
  const site = await memberOrigin();
  const pageUrl = site
    ? new URL(`/signup?next=${encodeURIComponent(next)}`, site).toString()
    : `/signup?next=${encodeURIComponent(next)}`;

  return (
    <AuthShell
      mode="join"
      next={next}
      title="Join FutureFlip"
      subtitle={
        selectedClass
          ? `You are joining ${selectedClass.title}. After this, that class is the first place your dashboard opens.`
          : undefined
      }
    >
      {inAppBrowser ? (
        <section className="rounded-2xl bg-pl-purple/60 p-4">
          <h2 className="text-xl font-bold">
            Open this page in Chrome or Safari
          </h2>
          <p className="mt-3 text-muted">
            Account creation with Google needs a full browser.
          </p>
          <CopyPageLink url={pageUrl} />
        </section>
      ) : googleSelected ? (
        <GoogleAuthOption
          entry="signup"
          next={next}
          enabled={googleReady}
          selected
        />
      ) : (
        <div className="space-y-6">
          <EmailSignUpForm next={next} variant="pl">
            <GoogleAuthOption
              entry="signup"
              next={next}
              enabled={googleReady}
            />
          </EmailSignUpForm>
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
