import { readAwards } from "@/components/opportunities/data";
import { z } from "zod";
import { readFile } from "node:fs/promises";
import fontkit from "@pdf-lib/fontkit";
import { PDFDocument, rgb } from "pdf-lib";
import { company } from "@/lib/content";
export async function GET(request: Request) {
  const code = z
    .uuid()
    .safeParse(new URL(request.url).searchParams.get("code")).data;
  const row =
    code &&
    (await readAwards(false))?.find((a) => a.code === code && !a.revoked);
  if (!row || !row.issued) return new Response(null, { status: 404 });
  const pdf = await PDFDocument.create();
  pdf.registerFontkit(fontkit);
  const font = await pdf.embedFont(
    await readFile(
      process.cwd() +
        "/node_modules/@fontsource/outfit/files/outfit-latin-400-normal.woff",
    ),
    { subset: true },
  );
  const page = pdf.addPage([842, 595]);
  const plum = rgb(30 / 255, 0, 33 / 255),
    gold = rgb(245 / 255, 184 / 255, 46 / 255);
  page.drawRectangle({
    x: 20,
    y: 20,
    width: 802,
    height: 555,
    borderColor: gold,
    borderWidth: 3,
  });
  function line(text: string, y: number, max: number) {
    const value = text.replace(/\s+/g, " ");
    const size = Math.min(max, 735 / font.widthOfTextAtSize(value, 1));
    page.drawText(value, {
      font,
      size,
      y,
      x: (842 - font.widthOfTextAtSize(value, size)) / 2,
      color: plum,
    });
  }
  line("FutureFlip Multimedia", 505, 24);
  line("Certificate of completion", 420, 52);
  line(row.name, 320, 40);
  line("completed the required lessons in", 270, 18);
  line(row.title, 210, 32);
  line("Issued " + row.issued.slice(0, 10), 140, 16);
  line(company.domain + "/verify/" + code, 75, 14);
  return new Response(Buffer.from(await pdf.save()), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": "attachment; filename=FutureFlip-certificate.pdf",
      "Cache-Control": "private, no-store",
    },
  });
}
