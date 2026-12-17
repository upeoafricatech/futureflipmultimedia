import { z } from "zod";
import { limitedBody } from "@/lib/request-body";
import { reconcileOrange } from "@/lib/ticket-gateway";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const id = z.uuid().safeParse((await params).id).data;
  if (!id) return new Response(null, { status: 404 });
  const raw = await limitedBody(request, 16384);
  if (!raw) return new Response(null, { status: 413 });
  let payload;
  try {
    payload = z
      .object({
        notif_token: z.string().min(1).max(4096),
        order_id: z.literal(id).optional(),
      })
      .parse(JSON.parse(raw.toString("utf8")));
  } catch {
    return new Response(null, { status: 400 });
  }
  try {
    // Never accept the caller's amount, transaction ID or outcome as proof.
    const outcome = await reconcileOrange(id, payload.notif_token);
    return new Response(null, {
      status: !outcome ? 401 : outcome === "pending" ? 503 : 204,
    });
  } catch {
    return new Response(null, { status: 503 });
  }
}
