import { formsService } from "@/lib/verified-forms";
import { limitedBody } from "@/lib/request-body";
import { gateway, reconcile } from "@/lib/ticket-gateway";
import { modes, notification, validSignature, checkoutId } from "@/lib/monime";
export async function POST(
  request: Request,
  { params }: { params: Promise<{ mode: string }> },
) {
  const mode = modes.safeParse((await params).mode);
  if (!mode.success) return new Response(null, { status: 404 });
  const config = await gateway(mode.data);
  if (!config?.keys) return new Response(null, { status: 503 });
  const raw = await limitedBody(request, 262144);
  if (!raw) return new Response(null, { status: 413 });
  if (
    !validSignature(
      raw,
      request.headers.get("monime-signature") ?? "",
      config.keys.secret,
    )
  )
    return new Response(null, { status: 401 });
  let payload;
  try {
    payload = notification.parse(JSON.parse(raw.toString("utf8")));
  } catch {
    return new Response(null, { status: 400 });
  }
  if (
    payload.object.type !== "checkout_session" ||
    !/^checkout_session\.(completed|cancelled|expired)$/.test(
      payload.event.name,
    )
  )
    return new Response(null, { status: 204 });
  if (!checkoutId.safeParse(payload.object.id).success)
    return new Response(null, { status: 400 });
  let state = "failed";
  try {
    state = await reconcile(config.keys, payload.object.id, payload.event.id);
  } catch {
    // Only verified deliveries are journalled. Never store the request or signature.
  }
  try {
    const log = await formsService()?.rpc("log_gateway_delivery", {
      p_mode: mode.data,
      p_session: payload.object.id,
      p_event: payload.event.id,
      p_name: payload.event.name,
      p_result: state,
    });
    if (!log || log.error || state === "pending" || state === "failed")
      return new Response(null, { status: 503 });
    return new Response(null, { status: 204 });
  } catch {
    return new Response(null, { status: 503 });
  }
}
