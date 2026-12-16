import { CookieConsent } from "@/components/public/cookie-consent";
import { MobileTabBar } from "@/components/public/mobile-tab-bar";
import { SiteFooter } from "@/components/public/site-footer";
import { SiteHeader, type SiteViewer } from "@/components/public/site-header";
import { getClaims, getOwnProfile } from "@/lib/auth";
import { getPublicEnv } from "@/lib/env";
import { memberName } from "../dashboard/member-name";

async function loadViewer(): Promise<SiteViewer | null> {
  const env = getPublicEnv();
  if (
    !env.NEXT_PUBLIC_SUPABASE_URL ||
    !env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
  ) {
    return null;
  }

  try {
    const claims = await getClaims();
    if (!claims?.sub) {
      return null;
    }
    const emailValue = (claims as { email?: unknown }).email;
    const profile = await getOwnProfile();
    return {
      name: memberName(profile?.fullName, claims.user_metadata),
      photo: profile?.photo,
      email: typeof emailValue === "string" ? emailValue : null,
    };
  } catch {
    return null;
  }
}

export default async function PublicLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const viewer = await loadViewer();

  return (
    <div className="flex min-h-full flex-col pb-[calc(5rem+env(safe-area-inset-bottom))] lg:pb-0">
      <a href="#main-content" className="skip-content">
        Skip to content
      </a>
      <SiteHeader viewer={viewer} />
      <main id="main-content" tabIndex={-1} className="flex-1">
        {children}
      </main>
      <SiteFooter />
      <CookieConsent />
      <MobileTabBar viewer={viewer} />
    </div>
  );
}
