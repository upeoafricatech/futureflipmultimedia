import type { NextRequest } from "next/server";
import { z } from "zod";

// Link previews and email scanners may visit GET URLs automatically.
export function GET(request: NextRequest) {
  const token = z.uuid().safeParse(request.nextUrl.searchParams.get("token"));
  if (!token.success)
    return new Response("Invalid unsubscribe link", { status: 400 });
  return new Response(null, {
    status: 303,
    headers: {
      Location: "/unsubscribe?token=" + token.data,
      "Cache-Control": "no-store",
      "Referrer-Policy": "same-origin",
    },
  });
}
