import { readAwards } from "@/components/opportunities/data";
import { z } from "zod";
import { certificatePdf } from "@/lib/certificate-pdf";
export async function GET(request: Request) {
  const code = z
    .uuid()
    .safeParse(new URL(request.url).searchParams.get("code")).data;
  const row =
    code && (await readAwards())?.find((a) => a.code === code && !a.revoked);
  if (!row || !row.issued) return new Response(null, { status: 404 });
  return certificatePdf(row);
}
