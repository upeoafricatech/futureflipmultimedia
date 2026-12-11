import Link from "next/link";
import { AuthBenefitsSlider } from "@/components/auth/auth-benefits-slider";
import { cn } from "@/lib/utils";

type AuthMode = "signin" | "join";

export function AuthShell({
  mode,
  next,
  children,
  title,
  subtitle,
}: {
  mode: AuthMode;
  next: string;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  const nextQ = `?next=${encodeURIComponent(next)}`;

  return (
    <main className="relative min-h-dvh bg-night text-paper">
      <div className="mx-auto flex min-h-dvh w-full max-w-[1440px]">
        <section className="flex w-full flex-col px-5 py-6 sm:px-8 lg:w-[58%] lg:px-12 lg:py-8 xl:px-16">
          <Link
            href="/"
            className="inline-flex w-fit items-center gap-2.5 text-paper"
          >
            <span
              aria-hidden
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-paper/30 text-[11px] font-bold tracking-wide"
            >
              FF
            </span>
            <span className="text-lg font-bold tracking-tight">FutureFlip</span>
          </Link>

          <div className="mx-auto flex w-full max-w-[468px] flex-1 flex-col justify-center py-10 lg:mx-0 lg:py-12">
            <div className="rounded-full bg-pl-purple p-1">
              <div className="grid grid-cols-2 gap-1">
                <Link
                  href={`/login${nextQ}`}
                  className={cn(
                    "inline-flex h-8 items-center justify-center rounded-full px-3 text-sm font-semibold transition-colors",
                    mode === "signin"
                      ? "bg-paper text-pl-purple"
                      : "bg-transparent text-paper hover:bg-paper/5",
                  )}
                >
                  Sign in
                </Link>
                <Link
                  href={`/signup${nextQ}`}
                  className={cn(
                    "inline-flex h-8 items-center justify-center rounded-full px-3 text-sm font-semibold transition-colors",
                    mode === "join"
                      ? "bg-paper text-pl-purple"
                      : "bg-transparent text-paper hover:bg-paper/5",
                  )}
                >
                  Join FutureFlip
                </Link>
              </div>
            </div>

            <h1 className="mt-10 text-[40px] font-bold leading-none tracking-tight text-paper">
              {title}
            </h1>
            {subtitle ? (
              <p className="mt-4 text-base text-muted">{subtitle}</p>
            ) : null}

            <div className="mt-8">{children}</div>

            <p className="mt-10 text-sm text-muted">
              <Link href="/" className="hover:text-paper hover:underline">
                Back to the site
              </Link>
            </p>
          </div>
        </section>

        <div className="hidden h-auto py-4 pr-4 lg:block lg:w-[42%] lg:py-5 lg:pr-5">
          <div className="h-full min-h-[calc(100dvh-2.5rem)]">
            <AuthBenefitsSlider />
          </div>
        </div>
      </div>
    </main>
  );
}

const AUTH_FIELD_BORDER = "border-[#af99b1]";
const AUTH_FIELD_BG = "bg-[#28002b]";
const AUTH_FIELD_RING = "focus-visible:ring-[#05f0ff]";

export const authFieldClass = [
  "h-12 w-full rounded-lg border px-4 text-base text-paper",
  "placeholder:text-paper/45 focus-visible:outline-none focus-visible:ring-2",
  AUTH_FIELD_BORDER,
  AUTH_FIELD_BG,
  AUTH_FIELD_RING,
].join(" ");

export const authPrimaryButtonClass =
  "inline-flex h-10 w-full items-center justify-center rounded-full bg-paper px-4 text-sm font-semibold text-pl-purple transition-opacity hover:opacity-95 disabled:opacity-50";

export const authGoogleButtonClass =
  "inline-flex h-10 w-full items-center justify-center gap-3 rounded-full border border-paper bg-transparent px-4 text-sm font-semibold text-paper transition-colors hover:bg-paper/5 disabled:opacity-50";
