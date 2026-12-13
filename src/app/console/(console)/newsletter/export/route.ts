import { NextResponse } from "next/server";
import { createClient } from "@/lib/console-supabase/server";
import { getStaff } from "@/lib/cms";
import { filters, csvCell } from "@/lib/newsletter";

export async function GET(request: Request) {
  const staff = await getStaff();
  if (!staff) return new NextResponse("Sign in required.", { status: 401 });

  const status = new URL(request.url).searchParams.get("status");
  const supabase = await createClient();
  const sp = new URL(request.url).searchParams;
  const { origin, term } = filters(sp.get("q"), sp.get("source"));
  const lines = ["email,status,source,joined,unsubscribed"];
  for (let offset = 0; ; offset += 500) {
    let query = supabase
      .from("newsletter_subscribers")
      .select("email, status, source, created_at, unsubscribed_at")
      .order("created_at", { ascending: false })
      .order("id")
      .range(offset, offset + 499);
    if (origin) query = query.eq("source", origin);
    if (term) query = query.ilike("email", "%" + term + "%");
    if (status === "subscribed" || status === "unsubscribed")
      query = query.eq("status", status);

    const { data, error } = await query;
    if (error)
      return new NextResponse("Could not export the mailing list.", {
        status: 500,
      });

    for (const row of data ?? []) {
      lines.push(
        [
          row.email,
          row.status,
          row.source,
          row.created_at,
          row.unsubscribed_at ?? "",
        ]
          .map(csvCell)
          .join(","),
      );
    }

    if (data.length < 500) break;
  }
  return new NextResponse(lines.join("\n"), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="mailing-list.csv"',
      "Cache-Control": "no-store",
    },
  });
}
