import { FormChallenge } from "@/components/security/TurnstileField";
import type { Metadata } from "next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { GoogleIcon } from "@/components/icons/google";
import { EmailSignUpForm } from "@/components/auth/email-auth-forms";
import { AuthShell, authGoogleButtonClass } from "@/components/auth/auth-shell";
import { CopyPageLink } from "../login/copy-page-link";
import { accountOrigin } from "@/lib/env";
import { getClaims, isGoogleSignInConfigured, safeNextPath } from "@/lib/auth";
import { classFromNext } from "@/content/masterclass";
import { startGoogleSignIn } from "../login/actions";

export const metadata: Metadata = {
  title: "Join FutureFlip",
};

const IN_APP_BROWSER =
  /FBAN|FBAV|Instagram|TikTok|musical_ly|BytedanceWebview|; wv\)/;

function firstParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function SignUpPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string | string[] }>;
}) {
  const params = await searchParams;
  const next = safeNextPath(firstParam(params.next));
  const selectedClass = classFromNext(next);
  const claims = await getClaims();
  if (claims?.sub) redirect(next);

  const headerStore = await headers();
  const inAppBrowser = IN_APP_BROWSER.test(headerStore.get("user-agent") ?? "");
  const googleReady = isGoogleSignInConfigured();
  const site = accountOrigin();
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
      ) : (
        <div className="space-y-6">
          <EmailSignUpForm next={next} variant="pl">
            {googleReady ? (
              <>
                <div className="flex items-center gap-3 text-sm text-muted">
                  <span className="h-px flex-1 bg-paper/15" />
                  Or
                  <span className="h-px flex-1 bg-paper/15" />
                </div>

                <form action={startGoogleSignIn} className="space-y-3">
                  <FormChallenge action="google" theme="dark" />
                  <input type="hidden" name="next" value={next} />
                  <button type="submit" className={authGoogleButtonClass}>
                    <GoogleIcon className="h-5 w-5" />
                    Join with Google
                  </button>
                </form>
              </>
            ) : null}
          </EmailSignUpForm>
        </div>
      )}
    </AuthShell>
  );
}
