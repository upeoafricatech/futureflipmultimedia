"use client";
import { ticketReference, ticketQR } from "@/lib/tickets";
import QRCode from "qrcode";
import { useRef, useState, useEffect } from "react";
import { Download, Printer } from "lucide-react";

type ReceiptProps = {
  id: string;
  title: string;
  when: string;
  venue: string;
  tier: string;
  total: string;
  demo: boolean;
  issued: string;
  used: boolean;
  holder?: string;
};
export function Receipt({ ticket: t }: { ticket: ReceiptProps }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [url, setUrl] = useState("");
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const host =
      location.hostname === "localhost" || location.hostname === "127.0.0.1"
        ? location.origin
        : "https://" +
          (process.env.NEXT_PUBLIC_ADMIN_HOST ||
            "console.futureflipmultimedia.com");
    const qr = QRCode.create(ticketQR(t.id, t.demo, host), {
      errorCorrectionLevel: "M",
    });
    const unit = 8,
      side = qr.modules.size * unit;
    const width = 576;
    const font = (size: number, bold = false) =>
      (bold ? "700 " : "400 ") + size + "px monospace";
    const lines: { text: string; size: number; bold: boolean }[] = [];
    function line(value: string, size = 25, bold = false) {
      ctx!.font = font(size, bold);
      let part = "";
      for (const ch of value) {
        if (ctx!.measureText(part + ch).width > width - 52) {
          lines.push({ text: part, size, bold });
          part = "";
        }
        part += ch;
      }
      lines.push({ text: part, size, bold });
    }
    line("FutureFlip", 46, true);
    line(
      t.demo ? "DEMO / NO ADMISSION" : t.used ? "CHECKED IN" : "EVENT TICKET",
      27,
      true,
    );
    line("-------------------------------");
    line(t.title, 30, true);
    line(t.when);
    line(t.venue);
    line("-------------------------------");
    line(t.tier, 32, true);
    line((t.demo ? "Sample price" : "Total") + "   " + t.total, 27, true);
    line("Issued " + t.issued, 20);
    if (t.holder) line(t.holder, 22, true);
    line(ticketReference(t.id), 24, true);
    canvas.width = width;
    canvas.height = lines.reduce((a, l) => a + l.size + 12, 0) + side + 128;
    // Thermal printers use monochrome pixels.
    ctx.fillStyle = "white";
    ctx.fillRect(0, 0, width, canvas.height);
    ctx.fillStyle = "black";
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    let y = 28;
    for (const l of lines) {
      ctx.font = font(l.size, l.bold);
      ctx.fillText(l.text, width / 2, y);
      y += l.size + 12;
    }
    y += 32;
    for (let i = 0; i < qr.modules.size; i++)
      for (let j = 0; j < qr.modules.size; j++)
        if (qr.modules.get(i, j))
          ctx.fillRect((width - side) / 2 + j * unit, y + i * unit, unit, unit);
    setUrl(canvas.toDataURL("image/png"));
  }, [t]);
  function print() {
    const win = window.open("", "_blank", "width=380,height=720");
    if (!win) return;
    const doc = win.document;
    doc.title = "FutureFlip ticket";
    const style = doc.createElement("style");
    style.textContent =
      "@page{size:80mm " +
      Math.ceil(((ref.current?.height ?? 1152) * 72) / 576 + 6) +
      "mm;margin:0}body{margin:0}img{display:block;width:min(72mm,94%);margin:2mm auto}";
    doc.head.append(style);
    const img = doc.createElement("img");
    img.onload = () => {
      win.focus();
      win.print();
    };
    img.src = url;
    doc.body.append(img);
  }
  return (
    <div className="mx-auto w-full max-w-xs">
      <canvas
        ref={ref}
        className="block h-auto w-full border border-dashed border-line"
        aria-label={
          "Ticket receipt for " + t.title + ", " + t.tier + ", " + t.total
        }
      />
      {url && (
        <div className="mt-3 flex flex-wrap gap-2 text-sm font-semibold">
          <a
            href={url}
            download={"futureflip-" + ticketReference(t.id) + ".png"}
            className="inline-flex min-h-11 grow items-center justify-center gap-2 rounded-lg bg-brand-600 px-3 text-white"
          >
            <Download size={16} />
            Download
          </a>
          <button
            onClick={print}
            className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border border-line px-4"
          >
            <Printer size={16} />
            Print
          </button>
        </div>
      )}
    </div>
  );
}
