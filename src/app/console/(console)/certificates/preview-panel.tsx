"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import { ChevronDown, Download, Eye } from "lucide-react";
import QRCode from "qrcode";
import { company } from "@/lib/content";
import { sessionTime } from "@/lib/programmes";

type Award = {
  id: string;
  name: string;
  title: string;
  email: string;
  earned: string;
  issued: string | null;
  revoked: string | null;
  code: string | null;
};
const Preview = createContext<{ open: string; toggle: (id: string) => void }>({
  open: "",
  toggle: () => {},
});
export function PreviewProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState("");
  return (
    <Preview.Provider
      value={{ open, toggle: (id) => setOpen((old) => (old === id ? "" : id)) }}
    >
      {children}
    </Preview.Provider>
  );
}

export function PreviewButton({ id = "template" }: { id?: string }) {
  const { open, toggle } = useContext(Preview);
  const active = open === id;
  return (
    <button
      type="button"
      className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 text-sm font-medium text-brand-700 hover:underline"
      aria-expanded={active}
      aria-controls={active ? "preview-" + id : undefined}
      onClick={() => toggle(id)}
    >
      <Eye size={16} />
      {active
        ? "Close preview"
        : id === "template"
          ? "Preview template"
          : "Preview"}
      <ChevronDown size={14} className={active ? "rotate-180" : ""} />
    </button>
  );
}

function Artwork({ award }: { award?: Award }) {
  const name = award?.name ?? "Recipient name",
    title = award?.title ?? "Masterclass title";
  const url =
    award?.issued && award.code && !award.revoked
      ? company.domain + "/verify/" + award.code
      : null;
  const qr = url
    ? QRCode.create(url, { errorCorrectionLevel: "M" }).modules
    : null;
  const pixels: string[] = [];
  if (qr)
    for (let y = 0; y < qr.size; y++)
      for (let x = 0; x < qr.size; x++)
        if (qr.get(y, x)) pixels.push("M" + x + " " + y + "h1v1h-1z");
  return (
    <svg
      viewBox="0 0 842 595"
      role="img"
      aria-label={"Certificate of completion for " + name + " · " + title}
      className="w-full max-w-3xl fill-night"
      textAnchor="middle"
    >
      <image href="/images/certificate-art.png" width="842" height="595" />
      <text
        x="421"
        y="309"
        fontFamily="Times New Roman, serif"
        fontStyle="italic"
        fontSize={Math.min(52, 1040 / name.length)}
      >
        {name}
      </text>
      <text
        x="421"
        y="401"
        fontSize={Math.min(27, 1000 / title.length)}
        fontWeight="700"
      >
        {title}
      </text>
      {url && qr && award?.issued ? (
        <>
          <svg
            x="644"
            y="434"
            width="86"
            height="86"
            viewBox={[-4, -4, qr.size + 8, qr.size + 8].join(" ")}
          >
            <rect
              x="-4"
              y="-4"
              width="100%"
              height="100%"
              className="fill-paper"
            />
            <path d={pixels.join("")} />
          </svg>
          <text
            x="567"
            y="482"
            fontFamily="Times New Roman, serif"
            fontSize="16"
          >
            {new Intl.DateTimeFormat("en-GB", {
              dateStyle: "long",
              timeZone: "Africa/Freetown",
            }).format(new Date(award.issued))}
          </text>
          <text x="567" y="512" fontSize="9" letterSpacing="2">
            DATE ISSUED
          </text>
          <text x="687" y="530" fontSize="9">
            Scan to verify
          </text>
          <text x="231" y="533" fontSize="7">
            {url.replace("https://www.", "")}
          </text>
        </>
      ) : (
        <>
          <text
            x="620"
            y="482"
            fontFamily="Times New Roman, serif"
            fontSize="17"
          >
            {award?.revoked ? "REVOKED" : "PREVIEW"}
          </text>
          <text x="620" y="512" fontSize="9" letterSpacing="2">
            NOT VALID
          </text>
        </>
      )}
    </svg>
  );
}

export function PreviewPanel({ award }: { award?: Award }) {
  const { open } = useContext(Preview);
  const id = award?.id ?? "template";
  if (open !== id) return null;
  const panel = (
    <section
      id={"preview-" + id}
      className="mb-4 grid items-center justify-items-center gap-5 bg-surface-2 p-4 lg:p-6"
    >
      <Artwork award={award} />
      {award && (
        <dl className="grid w-full max-w-3xl gap-4 text-sm wrap-anywhere sm:grid-cols-2">
          <div>
            <dt className="text-xs text-body">Recipient</dt>
            <dd className="font-semibold">{award.name}</dd>
            <dd>{award.email}</dd>
          </div>
          <div>
            <dt className="text-xs text-body">Masterclass</dt>
            <dd className="font-semibold">{award.title}</dd>
          </div>
          <div>
            <dt className="text-xs text-body">Completed</dt>
            <dd>{sessionTime(award.earned)}</dd>
          </div>
          <div>
            <dt className="text-xs text-body">Issued</dt>
            <dd>
              {award.issued ? sessionTime(award.issued) : "Awaiting review"}
            </dd>
          </div>
          {award.revoked && (
            <div>
              <dt className="text-xs text-body">Revoked</dt>
              <dd>{sessionTime(award.revoked)}</dd>
            </div>
          )}
        </dl>
      )}
      <a
        className="inline-flex items-center gap-2 text-sm font-semibold text-brand-700"
        download
        href={
          "/console/certificates/preview?download=1" +
          (award ? "&id=" + award.id : "")
        }
      >
        <Download size={16} />
        Download {award?.issued && !award.revoked
          ? "certificate"
          : "preview"}{" "}
        PDF
      </a>
    </section>
  );
  return award ? (
    <tr className="max-lg:block">
      <td className="max-lg:block" colSpan={4}>
        {panel}
      </td>
    </tr>
  ) : (
    panel
  );
}
