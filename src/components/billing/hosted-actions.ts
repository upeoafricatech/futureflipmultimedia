"use server";
import { z } from "zod";
import { getClaims, requireUser } from "@/lib/auth";
import { sessionDigest } from "@/lib/guest";
import { formVerified } from "@/lib/turnstile";
import {
  abandon,
  beginHosted,
  gateway,
  historyFor,
  openAttempt,
  reconcile,
  type Buyer,
} from "@/lib/ticket-gateway";
import { revalidatePath } from "next/cache";

async function identity(guest: boolean): Promise<Buyer> {
  if (guest) {
    const token = await sessionDigest();
    if (!token || (await getClaims()))
      throw Error("Verify your guest email again");
    return { token };
  }
  return { member: (await requireUser("/dashboard/payments")).sub };
}
const order = z.discriminatedUnion("kind", [
  z.object({
    kind: z.literal("vote"),
    target: z.uuid(),
    pick: z.uuid(),
    revision: z.int().positive(),
    price: z.number().positive().multipleOf(0.01),
    guest: z.boolean(),
  }),
  z.object({
    kind: z.literal("class"),
    target: z.uuid(),
    price: z.number().positive().multipleOf(0.01),
    guest: z.literal(false),
  }),
]);
export async function launchCheckout(raw: unknown, challenge: string) {
  const { data } = order.safeParse(raw);
  if (
    !data ||
    !z.string().max(4096).safeParse(challenge).success ||
    !(await formVerified(challenge, data.kind))
  )
    return { error: "Check your selection and complete verification." };
  try {
    const buyer = await identity(data.guest);
    return { url: await beginHosted(buyer, data) };
  } catch {
    return {
      error:
        "Could not start payment. Refresh to check availability and your existing orders.",
    };
  }
}
const request = z.object({
  id: z.uuid(),
  guest: z.boolean(),
  resume: z.boolean(),
  cancel: z.boolean().optional(),
});
export async function checkHosted(raw: unknown) {
  const { data } = request.safeParse(raw);
  if (!data) return { error: "Invalid order." };
  try {
    const buyer = await identity(data.guest);
    const [h] = await historyFor(buyer, data.id);
    if (!h) throw Error();
    if (h.state === "pending" && data.cancel) await abandon(buyer, h.id);
    else if (h.state === "pending") {
      if (data.resume) return { url: await openAttempt(h) };
      if (!h.session_id)
        return { error: "Checkout did not open. Resume to try again." };
      const keys = (await gateway(h.mode))?.keys;
      if (!keys) throw Error();
      if ((await reconcile(keys, h.session_id)) === "pending")
        return {
          error:
            "Payment is still pending. If you’ve paid, check again shortly.",
        };
    }
    revalidatePath(data.guest ? "/guest" : "/dashboard/payments");
    return { updated: true };
  } catch {
    return {
      error: "We couldn’t verify payment. Check your connection and try again.",
    };
  }
}
