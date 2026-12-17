import { readFile } from "node:fs/promises";
import fontkit from "@pdf-lib/fontkit";
import { PDFDocument, rgb, degrees, StandardFonts } from "pdf-lib";
import QRCode from "qrcode";
import { company } from "@/lib/content";

type Certificate = {
  name: string;
  title: string;
  issued: string | null;
  revoked: string | null;
  code: string | null;
};

export async function certificatePdf(row: Certificate, inline = false) {
  const pdf = await PDFDocument.create();
  pdf.registerFontkit(fontkit);
  // Serverless bundles can omit the pnpm font symlinks. Keep printable PDF fonts available.
  const [regular, bold] = await Promise.all([
    readFile(
      process.cwd() +
        "/node_modules/@fontsource/outfit/files/outfit-latin-400-normal.woff",
    )
      .then((bytes) => pdf.embedFont(bytes, { subset: true }))
      .catch(() => pdf.embedFont(StandardFonts.Helvetica)),
    readFile(
      process.cwd() +
        "/node_modules/@fontsource/outfit/files/outfit-latin-700-normal.woff",
    )
      .then((bytes) => pdf.embedFont(bytes, { subset: true }))
      .catch(() => pdf.embedFont(StandardFonts.HelveticaBold)),
  ]);
  const page = pdf.addPage([842, 595]);
  const plum = rgb(30 / 255, 0, 33 / 255),
    gold = rgb(245 / 255, 184 / 255, 46 / 255),
    white = rgb(1, 1, 1);
  const valid = row.code && row.issued && !row.revoked;
  const status = row.revoked ? "REVOKED" : valid ? "ISSUED" : "PREVIEW";
  pdf.setTitle("FutureFlip | Certificate of completion | " + status);
  function line(
    text: string,
    y: number,
    max: number,
    font = regular,
    color = plum,
    x = 421,
    width = 720,
    opacity = 1,
  ) {
    const value = text.replace(/[\r\n\t]+/g, " ").trim();
    if (
      (font === serif || font === script) &&
      [...value].some(
        (ch) => !font.getCharacterSet().includes(ch.codePointAt(0)!),
      )
    )
      font = regular;
    const size = Math.min(max, width / font.widthOfTextAtSize(value, 1));
    page.drawText(value, {
      font,
      size,
      y,
      x: x - font.widthOfTextAtSize(value, size) / 2,
      color,
      opacity,
    });
  }
  const serif = await pdf.embedFont(StandardFonts.TimesRoman);
  const script = await pdf.embedFont(StandardFonts.TimesRomanItalic);
  const bronze = rgb(0.55, 0.36, 0.09);
  const violet = rgb(65 / 255, 5 / 255, 75 / 255);
  const path = (
    d: string,
    x: number,
    y: number,
    color = gold,
    opacity = 1,
    angle = 0,
  ) => page.drawSvgPath(d, { x, y, color, opacity, rotate: degrees(angle) });
  function rule(
    x: number,
    y: number,
    end: number,
    color = bronze,
    thickness = 0.65,
  ) {
    page.drawLine({ start: { x, y }, end: { x: end, y }, color, thickness });
  }
  function diamond(x: number, y: number, r: number, color = bronze) {
    path(`M0 -${r} L${r} 0 L0 ${r} L-${r} 0 Z`, x, y, color);
  }
  function rosette(
    cx: number,
    cy: number,
    radius: number,
    amp: number,
    petals: number,
    color = gold,
    opacity = 1,
  ) {
    const pts = Array.from({ length: petals * 12 }, (_, i) => {
      const t = (i * Math.PI) / (petals * 6),
        r = radius + amp * Math.cos(petals * t);
      return (
        (i ? "L" : "M") +
        (r * Math.cos(t)).toFixed(2) +
        " " +
        (r * Math.sin(t)).toFixed(2)
      );
    });
    page.drawSvgPath(pts.join(" ") + "Z", {
      x: cx,
      y: cy,
      borderColor: color,
      borderWidth: 0.55,
      borderOpacity: opacity,
    });
  }
  page.drawRectangle({
    x: 0,
    y: 0,
    width: 842,
    height: 595,
    color: rgb(1, 0.994, 0.974),
  });
  // Opposing silk folds with fine engraved threads, drawn as print vectors.
  for (const [x, y, a] of [
    [0, 595, 0],
    [842, 0, 180],
  ]) {
    path("M0 0 H304 C137 18 115 56 52 128 Q13 186 0 270 Z", x, y, gold, 1, a);
    path("M0 0 H276 C84 28 40 127 0 245 Z", x, y, plum, 1, a);
    path("M0 0 H180 Q40 31 0 180 Z", x, y, violet, 1, a);
    for (let i = 0; i < 32; i++) {
      page.drawSvgPath(
        `M0 ${72 + i * 5} Q${20 + i * 1.1} ${12 + i * 2.35} ${240 - i * 5} 0`,
        {
          x,
          y,
          rotate: degrees(a),
          borderColor: gold,
          borderOpacity: 0.56,
          borderWidth: 0.44,
        },
      );
    }
  }
  for (const inset of [20, 25, 29]) {
    page.drawRectangle({
      x: inset,
      y: inset,
      width: 842 - 2 * inset,
      height: 595 - 2 * inset,
      borderColor: inset === 25 ? gold : bronze,
      borderWidth: inset === 25 ? 1.5 : 0.45,
    });
  }
  for (const [x, y, a] of [
    [770, 523, 0],
    [72, 72, 180],
  ]) {
    for (let i = 0; i < 4; i++) {
      page.drawSvgPath(`M-87 ${-33 + i * 3} Q28 -33 32 77`, {
        x,
        y,
        rotate: degrees(a),
        borderColor: bronze,
        borderWidth: 0.6,
      });
    }
    diamond(x, y, 5);
  }
  for (let i = 0; i < 12; i++)
    rosette(421, 294, 68 + i * 2, 16 - i * 0.8, 24, bronze, 0.09);
  line("FF", 273, 65, bold, plum, 421, 120, 0.04);
  line("FutureFlip", 516, 24, bold);
  line("M U L T I M E D I A", 500, 9, regular, bronze);
  line("CERTIFICATE", 423, 63, serif);
  line("O F   C O M P L E T I O N", 393, 15, bold, bronze);
  rule(226, 398, 303);
  rule(539, 398, 616);
  diamond(309, 398, 3);
  diamond(533, 398, 3);
  line("This certificate is proudly presented to", 350, 17, serif);
  line(row.name, 286, 52, script, plum, 421, 626);
  rule(194, 266, 413);
  rule(429, 266, 648);
  diamond(421, 266, 4);
  line(
    "in recognition of successful completion of the masterclass",
    232,
    16,
    serif,
  );
  line(row.title, 194, 27, bold, plum, 421, 630);

  // Foil seal with two split ribbon tails and a guilloché edge.
  for (const a of [-18, 18]) {
    path("M-13 12 H13 V78 L0 68 L-13 78 Z", 421, 126, plum, 1, a);
    path("M-10 15 H-9 V74 H-10 Z M9 15 H10 V74 H9 Z", 421, 126, gold, 1, a);
  }
  page.drawCircle({ x: 421, y: 119, size: 47, color: gold });
  for (let i = 0; i < 6; i++) rosette(421, 119, 43 + i, 4, 36, bronze, 0.85);
  page.drawCircle({
    x: 421,
    y: 119,
    size: 38,
    color: plum,
    borderWidth: 1,
    borderColor: bronze,
  });
  page.drawCircle({
    x: 421,
    y: 119,
    size: 34,
    borderWidth: 0.65,
    borderColor: gold,
  });
  line("FF", 112, 26, bold, gold);
  line("F U T U R E F L I P", 101, 5.6, bold, white);
  diamond(421, 141, 3, gold);
  line("FutureFlip Multimedia", 113, 17, script, plum, 222, 210);
  rule(124, 101, 320);
  line("I S S U I N G   O R G A N I S A T I O N", 83, 8, bold, bronze, 222);
  if (valid && row.code && row.issued) {
    const url = company.domain + "/verify/" + row.code;
    const qr = await pdf.embedPng(
      await QRCode.toBuffer(url, {
        margin: 4,
        width: 400,
        errorCorrectionLevel: "M",
      }),
    );
    page.drawImage(qr, { x: 644, y: 75, width: 86, height: 86 });
    const date = new Intl.DateTimeFormat("en-GB", {
      dateStyle: "long",
      timeZone: "Africa/Freetown",
    }).format(new Date(row.issued));
    line(date, 113, 16, serif, plum, 567, 135);
    rule(501, 101, 633);
    line("D A T E   I S S U E D", 83, 8, bold, bronze, 567);
    line("Scan to verify", 65, 9, regular, plum, 687);
    line(url.replace("https://www.", ""), 62, 9, regular, plum, 231, 231);
  } else {
    line(status, 113, 17, serif, plum, 620, 192);
    rule(522, 101, 718);
    line("N O T   V A L I D", 83, 9, bold, bronze, 620);
  }
  return new Response(Buffer.from(await pdf.save()), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition":
        (inline ? "inline" : "attachment") +
        '; filename="FutureFlip-' +
        status.toLowerCase() +
        '.pdf"',
      "Cache-Control": "private, no-store",
      "X-Robots-Tag": "noindex",
    },
  });
}
