import type { MetadataRoute } from "next";
import { headers } from "next/headers";
import { company } from "@/lib/content";
export default async function robots(): Promise<MetadataRoute.Robots> {
  const host = (await headers()).get("host")?.split(":")[0].toLowerCase();
  const publicHost = new URL(company.domain).hostname;
  // Login and redirect responses must be crawlable for noindex to be seen.
  if (
    host ===
      (process.env.NEXT_PUBLIC_ADMIN_HOST ||
        "console.futureflipmultimedia.com") ||
    host ===
      (process.env.NEXT_PUBLIC_ACCOUNT_HOST ||
        "account.futureflipmultimedia.com")
  )
    return { rules: { userAgent: "*", disallow: ["/api/", "/auth/"] } };
  if (
    process.env.VERCEL_ENV === "preview" ||
    (host !== publicHost && host !== "localhost" && host !== "127.0.0.1")
  )
    return { rules: { userAgent: "*", disallow: "/" } };
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/api/", "/auth/", "/unsubscribe"],
    },
    sitemap: company.domain + "/sitemap.xml",
  };
}
