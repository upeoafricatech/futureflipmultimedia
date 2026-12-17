import { z } from "zod";
import { access } from "@/components/opportunities/data";
import { certificatePdf } from "@/lib/certificate-pdf";
import { readRegister } from "../register";

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const id = params.get("id");
  const inline = params.get("download") !== "1";
  if (id === null) {
    await access(true, "certificates");
    return certificatePdf(
      {
        name: "Recipient name",
        title: "Masterclass title",
        code: null,
        issued: null,
        revoked: null,
      },
      inline,
    );
  }
  const parsed = z.uuid().safeParse(id);
  if (!parsed.success) return new Response(null, { status: 400 });
  const row = (await readRegister({ p_id: parsed.data }))?.rows[0];
  if (!row || row.id !== parsed.data)
    return new Response(null, { status: 404 });
  return certificatePdf(row, inline);
}
