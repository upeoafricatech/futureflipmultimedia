import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

import {
  isRemembered,
  REMEMBER_COOKIE,
  withRemember,
} from "@/lib/console-supabase/remember";

export async function proxy(request: NextRequest) {
  const host = (request.headers.get("host") ?? "").split(":")[0].toLowerCase();
  const local = ["127.0.0.1", "localhost"].includes(host);
  const adminHost =
    process.env.NEXT_PUBLIC_ADMIN_HOST || "console.futureflipmultimedia.com";
  const memberHost =
    process.env.NEXT_PUBLIC_ACCOUNT_HOST || "account.futureflipmultimedia.com";
  const consoleSite = host === adminHost;
  const accountSite = host === memberHost;
  const path = request.nextUrl.pathname;
  const target = request.nextUrl.clone();
  function redirect(pathname: string, destination?: string) {
    if (destination) {
      target.protocol = "https:";
      target.port = "";
      target.hostname = destination;
    }
    target.pathname = pathname;
    return NextResponse.redirect(target);
  }

  if (/^\/admin(?:\/|$)/.test(path))
    return redirect("/console", local ? undefined : adminHost);
  const api = /^\/api\/admin(?:\/|$)/.test(path);
  const consoleRoute = /^\/console(?:\/|$)/.test(path);
  const dashboard = /^\/dashboard(?:\/|$)/.test(path);
  const auth = /^\/(login|signup|forgot-password|auth)(?:\/|$)/.test(path);
  if (!local) {
    if (api && !consoleSite) return new NextResponse(null, { status: 404 });
    if (consoleRoute && !consoleSite) return redirect(path, adminHost);
    if (consoleSite && auth) return redirect("/console/login");
    if ((auth || dashboard) && !accountSite) return redirect(path, memberHost);
    if (consoleSite && path === "/") return redirect("/console");
    if (accountSite && path === "/") return redirect("/dashboard");
    if (
      (consoleSite || accountSite) &&
      !(
        consoleRoute ||
        dashboard ||
        auth ||
        api ||
        path.startsWith("/_next/") ||
        path.startsWith("/api/") ||
        path.includes(".")
      )
    ) {
      return redirect(path, "futureflipmultimedia.com");
    }
  }

  let response = NextResponse.next({ request });
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) {
    if (api) return new NextResponse(null, { status: 503 });
    if (consoleRoute && path !== "/console/login")
      return redirect("/console/login");
    return response;
  }
  const supabase = createServerClient(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => {
          request.cookies.set(name, value);
        });
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => {
          response.cookies.set(
            name,
            value,
            consoleRoute || api
              ? withRemember(
                  options,
                  isRemembered(request.cookies.get(REMEMBER_COOKIE)?.value),
                )
              : options,
          );
        });
      },
    },
  });

  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;

  if ((consoleRoute && path !== "/console/login") || api) {
    const allowed = userId && (await supabase.rpc("is_staff")).data === true;
    if (!allowed) {
      if (api) return new NextResponse(null, { status: userId ? 403 : 401 });
      target.search = "";
      if (userId) target.searchParams.set("error", "forbidden");
      target.searchParams.set("next", path);
      return redirect("/console/login");
    }
  }
  if (dashboard && !userId) {
    target.search = "";
    target.searchParams.set("next", path + request.nextUrl.search);
    return redirect("/login");
  }
  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
