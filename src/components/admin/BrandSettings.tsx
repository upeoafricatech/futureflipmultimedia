"use client";

import Image from "next/image";
import { useState, useTransition } from "react";
import { ImageUp } from "lucide-react";
import { saveBranding } from "@/app/console/(console)/settings/branding";
import { brandAssets, iconFiles } from "@/lib/brand";
import { AdminBtn, Panel } from "./ui";
import { FileField } from "./FileField";
import { Notice } from "./studio/controls";

// Derive every install size from one square image. Leave the maskable mark
// within the central safe circle even on launchers using rounded masks.
async function prepareIcon(file: File) {
  if (
    file.size > 5 * 1024 * 1024 ||
    !["image/png", "image/jpeg", "image/webp"].includes(file.type)
  )
    throw Error("Choose a PNG, JPEG or WebP up to 5 MB.");
  const image = await createImageBitmap(file);
  try {
    if (image.width !== image.height || image.width < 512)
      throw Error("Choose a square icon at least 512 pixels wide.");
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    if (!ctx) throw Error("Cannot prepare the icon on this device.");
    const files = new Map<string, Blob>();
    let preview = "";
    for (const [name, size] of Object.entries(iconFiles)) {
      canvas.width = canvas.height = size;
      const pad = name === "maskable" ? Math.ceil(size * 0.22) : 0;
      if (pad) {
        ctx.fillStyle = getComputedStyle(document.documentElement)
          .getPropertyValue("--color-night")
          .trim();
        ctx.fillRect(0, 0, size, size);
      }
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(image, pad, pad, size - 2 * pad, size - 2 * pad);
      const blob = await new Promise<Blob>((resolve, reject) =>
        canvas.toBlob(
          (b) =>
            b ? resolve(b) : reject(Error("Could not resize this icon.")),
          "image/png",
        ),
      );
      files.set(name, blob);
      if (name === "192") preview = canvas.toDataURL();
    }
    return { files, preview };
  } finally {
    image.close();
  }
}

export function BrandSettings({
  logo,
  icon,
  disabled,
}: {
  logo: string | null;
  icon: string | null;
  disabled: boolean;
}) {
  const [path, setPath] = useState(logo || "");
  const [pending, setPending] = useState<Awaited<
    ReturnType<typeof prepareIcon>
  > | null>();
  const [busy, start] = useTransition();
  const [message, setMessage] = useState<{ error: string | null }>();
  const current = brandAssets(path, icon);
  const src =
    pending === null ? brandAssets().small : pending?.preview || current.small;
  const locked = busy || disabled;
  const dirty = path !== (logo || "") || pending !== undefined;
  function save() {
    const form = new FormData();
    form.set("logo", path);
    form.set(
      "icon",
      pending === undefined ? "keep" : pending === null ? "remove" : "replace",
    );
    pending?.files.forEach((file, name) => form.set(name, file, name + ".png"));
    start(async () => {
      try {
        const result = await saveBranding(form);
        setMessage(result);
        if (!result.error) setPending(undefined);
      } catch {
        setMessage({ error: "Could not save. Refresh and try again." });
      }
    });
  }
  return (
    <Panel title="Logo and app icon">
      <div className="min-w-0 space-y-6">
        <FileField
          label="Platform logo"
          folder="brand"
          value={path}
          onChange={(v) => {
            setMessage(undefined);
            setPath(v);
          }}
          accept="image/png,image/jpeg,image/webp"
          disabled={locked}
          hint="Upload a PNG, JPEG or WebP for the website, dashboards, emails and invoices."
        />
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg bg-night p-4 text-paper">
          {current.logo ? (
            <Image
              alt="Platform logo preview"
              width={180}
              height={48}
              src={current.logo}
              className="h-10 w-auto max-w-full object-contain"
              unoptimized
            />
          ) : (
            <strong className="text-xl">
              Future<span className="text-mic-gold">Flip</span>
            </strong>
          )}
          <span className="text-xs">Header preview</span>
        </div>
        <section className="space-y-3 border-t border-line pt-5">
          <h3 className="font-semibold">Favicon and installed app icon</h3>
          <p className="text-sm text-body">
            Choose one square PNG, JPEG or WebP, at least 512 × 512 pixels and
            up to 5 MB. Keep the design clear at small sizes.
          </p>
          <div className="flex flex-wrap items-center gap-4 rounded-lg bg-surface-2 p-4">
            <Image
              alt="App icon preview"
              src={src}
              width={64}
              height={64}
              unoptimized
              className="size-16 rounded-xl"
            />
            <span className="inline-flex items-center gap-2 rounded-md border border-line bg-white px-3 py-2 text-sm">
              <Image
                alt="Favicon preview"
                src={src}
                width={16}
                height={16}
                unoptimized
              />
              FutureFlip
            </span>
          </div>
          {!disabled && (
            <div className="flex flex-wrap items-center gap-2">
              <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-md border border-line px-3 text-sm font-semibold focus-within:ring-2 focus-within:ring-brand-600">
                <ImageUp size={16} aria-hidden />
                Choose icon
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  disabled={locked}
                  className="sr-only"
                  onChange={(e) => {
                    const file = e.currentTarget.files?.[0];
                    e.currentTarget.value = "";
                    if (file)
                      start(async () => {
                        setMessage(undefined);
                        try {
                          setPending(await prepareIcon(file));
                        } catch (error) {
                          setMessage({
                            error:
                              error instanceof Error
                                ? error.message
                                : "Could not load this image.",
                          });
                        }
                      });
                  }}
                />
              </label>
              {((icon && pending !== null) || pending) && (
                <AdminBtn
                  disabled={locked}
                  variant="ghost"
                  onClick={() => {
                    setPending(icon ? null : undefined);
                    setMessage(undefined);
                  }}
                >
                  Restore default icon
                </AdminBtn>
              )}
            </div>
          )}
          <p className="text-xs text-body">
            Installed apps may take time to refresh. On iPhone, you may need to
            add the app to your Home Screen again.
          </p>
        </section>
        {!disabled && (
          <div className="flex flex-wrap items-center gap-3 border-t border-line pt-4">
            <AdminBtn disabled={busy || !dirty} pending={busy} onClick={save}>
              Save branding
            </AdminBtn>
            {dirty && (
              <AdminBtn
                variant="ghost"
                disabled={busy}
                onClick={() => {
                  setPending(undefined);
                  setPath(logo || "");
                  setMessage(undefined);
                }}
              >
                Discard
              </AdminBtn>
            )}
            {message && (
              <Notice tone={message.error ? "error" : "ok"}>
                {message.error || "Branding saved."}
              </Notice>
            )}
          </div>
        )}
      </div>
    </Panel>
  );
}
