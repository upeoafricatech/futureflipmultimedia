import { adminJson } from "@/lib/request-body";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getStaff } from "@/lib/cms";
import { firePublishWebhook } from "@/lib/notify";
import { submitToIndexNow } from "@/lib/indexnow";
import { company } from "@/lib/content";

const publication = z.object({
  type: z.enum(["article", "event"]),
  title: z.string().trim().min(1).max(500),
  url: z.string().url().refine(value => new URL(value).origin === company.domain),
  excerpt: z.string().max(5000).optional(),
});

export async function POST(request: Request) {
  const staff = await getStaff();
  if (!staff || staff.role === "sales") return NextResponse.json({error:"Forbidden"},{status:403});
  const body = publication.safeParse(await adminJson(request));
  if (!body.success) return NextResponse.json({error:"Invalid publication"},{status:400});
  await Promise.all([firePublishWebhook(body.data), submitToIndexNow([body.data.url])]);
  return NextResponse.json({ok:true});
}
