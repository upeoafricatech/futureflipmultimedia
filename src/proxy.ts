import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

function hostnameOf(request: NextRequest) {
  return (request.headers.get("host") ?? request.nextUrl.host)
    .split(":")[0]
    ?.toLowerCase();
}

function isLocalHost(host: string | undefined) {
  return host === "localhost" || host === "127.0.0.1";
}

export async function proxy(request: NextRequest) {
  let response = NextResponse.next({
    request,
  });

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  const adminHost = process.env.NEXT_PUBLIC_ADMIN_HOST?.toLowerCase() ?? null;
  const host = hostnameOf(request);
  const pathname = request.nextUrl.pathname;
  const onAdminHost = Boolean(adminHost && host === adminHost);
  const onPublicHost = !onAdminHost;

  // Production public site never serves /admin; send staff to the console host.
  if (
    onPublicHost &&
    adminHost &&
    !isLocalHost(host) &&
    pathname.startsWith("/admin")
  ) {
    const target = new URL(request.url);
    target.protocol = "https:";
    target.host = adminHost;
    return NextResponse.redirect(target);
  }

  // Console host: keep staff on /admin/* (and auth routes).
  if (onAdminHost) {
    if (pathname === "/" || pathname === "") {
      const rewrite = request.nextUrl.clone();
      rewrite.pathname = "/admin";
      return NextResponse.rewrite(rewrite);
    }

    const allowed =
      pathname.startsWith("/admin") ||
      pathname.startsWith("/login") ||
      pathname.startsWith("/signup") ||
      pathname.startsWith("/forgot-password") ||
      pathname.startsWith("/auth") ||
      pathname.startsWith("/api");

    if (!allowed) {
      const adminHome = request.nextUrl.clone();
      adminHome.pathname = "/admin";
      return NextResponse.redirect(adminHome);
    }
  }

  if (!url || !key) {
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
          response.cookies.set(name, value, options);
        });
      },
    },
  });

  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;

  if (!userId && (pathname.startsWith("/dashboard") || pathname.startsWith("/admin"))) {
    const loginUrl = request.nextUrl.clone();
    const returnPath = `${pathname}${request.nextUrl.search}`;
    loginUrl.pathname = "/login";
    loginUrl.search = "";
    loginUrl.searchParams.set("next", returnPath);
    return NextResponse.redirect(loginUrl);
  }

  if (userId && pathname.startsWith("/admin")) {
    const { data: roles } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", userId);

    const allowed = (roles ?? []).some((row) =>
      ["admin", "editor", "instructor"].includes(row.role),
    );

    if (!allowed) {
      if (onAdminHost) {
        const loginUrl = request.nextUrl.clone();
        loginUrl.pathname = "/login";
        loginUrl.searchParams.set("next", "/admin");
        loginUrl.searchParams.set("error", "forbidden");
        return NextResponse.redirect(loginUrl);
      }

      const dashboardUrl = request.nextUrl.clone();
      dashboardUrl.pathname = "/dashboard";
      return NextResponse.redirect(dashboardUrl);
    }
  }

  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
