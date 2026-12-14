import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

import {
  CONSOLE_AUTH_COOKIE,
  isRemembered,
  REMEMBER_COOKIE,
  withRemember,
} from "@/lib/console-supabase/remember";

export async function proxy(request: NextRequest) {
  const host = (request.headers.get("host") ?? "").split(":")[0].toLowerCase();
  const preview = process.env.VERCEL_ENV === "preview";
  const local = preview || ["127.0.0.1", "localhost"].includes(host);
  const adminHost =
    process.env.NEXT_PUBLIC_ADMIN_HOST || "console.futureflipmultimedia.com";
  const memberHost =
    process.env.NEXT_PUBLIC_ACCOUNT_HOST || "account.futureflipmultimedia.com";
  const consoleSite = host === adminHost;
  const accountSite = host === memberHost;
  // Keep the installed site's member pages in its own origin and cookie jar.
  // Device detection only chooses a host. All member checks below still apply.
  const mobile =
    request.headers.get("sec-ch-ua-mobile") === "?1" ||
    /Android|iPhone|iPad|iPod|Mobile/i.test(
      request.headers.get("user-agent") ?? "",
    );
  const mobileSite = mobile && host === "www.futureflipmultimedia.com";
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

  if (
    !local &&
    host === "futureflipmultimedia.com" &&
    ["GET", "HEAD"].includes(request.method)
  ) {
    target.protocol = "https:";
    target.host = "www.futureflipmultimedia.com";
    target.port = "";
    return NextResponse.redirect(target, 308);
  }
  if (
    [
      "/robots.txt",
      "/sitemap.xml",
      "/llms.txt",
      "/llm.txt",
      "/indexnow-key.txt",
      "/manifest.webmanifest",
    ].includes(path)
  ) {
    if (
      (consoleSite || accountSite) &&
      path !== "/robots.txt" &&
      path !== "/manifest.webmanifest"
    )
      return new NextResponse(null, { status: 404 });
    return NextResponse.next();
  }
  if (/^\/admin(?:\/|$)/.test(path))
    return redirect("/console", local ? undefined : adminHost);
  const api = /^\/api\/admin(?:\/|$)/.test(path);
  const consoleRoute = /^\/console(?:\/|$)/.test(path);
  const consoleSession = consoleRoute || api;
  const dashboard = /^\/dashboard(?:\/|$)/.test(path);
  const auth = /^\/(login|signup|forgot-password|auth)(?:\/|$)/.test(path);
  if (!local) {
    if (api && !consoleSite) return new NextResponse(null, { status: 404 });
    if (consoleRoute && !consoleSite) return redirect(path, adminHost);
    if (consoleSite && auth) return redirect("/console/login");
    if ((auth || dashboard) && !accountSite && !mobileSite)
      return redirect(path, memberHost);
    if (consoleSite && path === "/") return redirect("/console");
    if (accountSite && path === "/" && !mobile) return redirect("/dashboard");
    if (
      (consoleSite || (accountSite && !mobile)) &&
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
      return redirect(path, "www.futureflipmultimedia.com");
    }
  }

  if (api && !["GET", "HEAD"].includes(request.method)) {
    const origin = request.headers.get("origin");
    if (
      !origin ||
      origin !==
        (local ? request.nextUrl.protocol : "https:") +
          "//" +
          request.headers.get("host")
    )
      return new NextResponse(null, { status: 403 });
    if (Number(request.headers.get("content-length")) > 65536)
      return new NextResponse(null, { status: 413 });
  }
  if (path.startsWith("/api/webhooks/")) return NextResponse.next();
  if (
    !consoleRoute &&
    !api &&
    !dashboard &&
    /[.](svg|png|jpg|jpeg|gif|webp)$/i.test(path)
  )
    return NextResponse.next();
  let response = NextResponse.next({ request });
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) {
    if (api || dashboard) return new NextResponse(null, { status: 503 });
    if (consoleRoute && path !== "/console/login")
      return redirect("/console/login");
    return response;
  }
  const supabase = createServerClient(url, key, {
    cookieOptions: consoleSession ? { name: CONSOLE_AUTH_COOKIE } : undefined,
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
            consoleSession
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

  // Existing mobile sessions on the account origin can return to the site
  // without sharing credentials across sibling subdomains.
  if (
    !local &&
    accountSite &&
    mobile &&
    !auth &&
    !dashboard &&
    !api &&
    !path.startsWith("/api/") &&
    !path.includes(".") &&
    !userId
  ) {
    return redirect(path, "www.futureflipmultimedia.com");
  }

  if ((consoleRoute && path !== "/console/login") || api) {
    const role = userId ? (await supabase.rpc("staff_role")).data : null;
    if (role !== "owner" && role !== "editor" && role !== "sales") {
      if (api) return new NextResponse(null, { status: userId ? 403 : 401 });
      target.search = "";
      if (userId) target.searchParams.set("error", "forbidden");
      target.searchParams.set("next", path);
      return redirect("/console/login");
    }
    if (
      role !== "owner" &&
      /^\/console\/(?:members|audit)(?:\/|$)/.test(path)
    ) {
      return new NextResponse("Owner access required.", { status: 403 });
    }
  }
  if (
    dashboard &&
    (!userId || (await supabase.rpc("is_active_member")).data !== true)
  ) {
    target.search = "";
    target.searchParams.set("next", path + request.nextUrl.search);
    if (userId) target.searchParams.set("error", "member_access");
    return redirect("/login");
  }
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
