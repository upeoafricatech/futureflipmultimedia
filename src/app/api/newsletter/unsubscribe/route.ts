import { type NextRequest } from "next/server";
import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";

export async function GET(request: NextRequest) {
  const token = z.string().uuid().safeParse(request.nextUrl.searchParams.get("token"));
  if (!token.success) return new Response("Invalid unsubscribe link", {status:400});
  if (!process.env.SUPABASE_SECRET_KEY) return new Response("Mailing list unavailable", {status:503});
  const { error } = await createAdminClient().from("newsletter_subscribers")
    .update({status:"unsubscribed",unsubscribed_at:new Date().toISOString()})
    .eq("unsubscribe_token",token.data).eq("status","subscribed");
  if (error) return new Response("Please try again later", {status:503});
  return new Response("You have unsubscribed from the FutureFlip mailing list.", {headers:{"Cache-Control":"no-store"}});
}
