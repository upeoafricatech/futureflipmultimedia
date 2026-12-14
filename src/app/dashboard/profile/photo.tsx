"use client";

import Image from "next/image";
import { Camera, Trash2, ZoomIn } from "lucide-react";
import { useRef, useState } from "react";
import { avatarSize, maxPhotoBytes } from "./schema";

function crop(source: HTMLImageElement, zoom: number) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = avatarSize;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw Error();
  const { naturalWidth: w, naturalHeight: h } = source;
  const side = Math.min(w, h) / zoom;
  ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue(
    "--paper",
  );
  ctx.fillRect(0, 0, avatarSize, avatarSize);
  ctx.drawImage(
    source,
    (w - side) / 2,
    (h - side) / 2,
    side,
    side,
    0,
    0,
    avatarSize,
    avatarSize,
  );
  const result = canvas.toDataURL("image/jpeg", 0.85);
  if (result.length > 90000 || !result.startsWith("data:image/jpeg;base64,"))
    throw Error();
  return result;
}

export function ProfilePhoto({
  name,
  photo,
  busy,
  onChange,
  onProcessing,
}: {
  name: string;
  photo: string | null;
  busy: boolean;
  onChange: (photo: string | null) => void;
  onProcessing: (busy: boolean) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [original, setOriginal] = useState<HTMLImageElement | null>(null);
  const [zoom, setZoom] = useState(1);
  const [error, setError] = useState("");
  const initials =
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((p) => p[0])
      .join("")
      .toUpperCase() || "M";
  async function select(file: File) {
    if (
      !["image/jpeg", "image/png", "image/webp"].includes(file.type) ||
      !file.size ||
      file.size > maxPhotoBytes
    ) {
      setError("Choose a JPG, PNG or WebP up to 5 MB.");
      return;
    }
    onProcessing(true);
    const url = URL.createObjectURL(file);
    try {
      const img = new window.Image();
      img.src = url;
      await img.decode();
      const next = crop(img, 1);
      setOriginal(img);
      setZoom(1);
      setError("");
      onChange(next);
    } catch {
      setError("We couldn't read this photo. Try a different one.");
    } finally {
      URL.revokeObjectURL(url);
      onProcessing(false);
    }
  }
  return (
    <div className="relative flex flex-col items-center overflow-hidden rounded-media border border-line bg-paper px-5 pb-6 text-center">
      <div className="absolute inset-x-0 top-0 h-28 bg-linear-to-br from-night via-pl-purple to-brand-500">
        <div
          aria-hidden
          className="absolute -top-32 -right-12 size-60 rounded-full border-[24px] border-dance-violet/20 outline-24 outline-dance-violet/10"
        />
      </div>
      <div className="relative mt-11 grid size-32 place-items-center overflow-hidden rounded-full border-4 border-paper bg-brand-100 text-4xl font-semibold text-brand-700">
        {photo ? (
          <Image
            unoptimized
            src={photo}
            width={128}
            height={128}
            alt="Your profile preview"
            className="size-full object-cover"
          />
        ) : (
          initials
        )}
      </div>
      <h2 className="mt-4 max-w-full text-xl font-semibold wrap-anywhere">
        {name.trim() || "Your profile"}
      </h2>
      {original && photo && (
        <label className="mt-4 flex max-w-full items-center gap-2 text-sm">
          <ZoomIn size={18} />
          Zoom
          <input
            type="range"
            min="1"
            max="3"
            step=".05"
            value={zoom}
            disabled={busy}
            className="w-28 accent-brand-600"
            onChange={(event) => {
              const value = Number(event.target.value);
              if (!original) return;
              try {
                onChange(crop(original, value));
                setZoom(value);
                setError("");
              } catch {
                setError("Try a smaller photo.");
              }
            }}
          />
        </label>
      )}
      <input
        ref={input}
        hidden
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          if (file) void select(file);
        }}
      />
      <button
        type="button"
        disabled={busy}
        onClick={() => input.current?.click()}
        className="mt-5 inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-full bg-brand-50 px-5 font-semibold text-brand-700 hover:bg-brand-100"
      >
        <Camera size={18} />
        {photo ? "Change photo" : "Upload photo"}
      </button>
      {photo && (
        <button
          type="button"
          disabled={busy}
          onClick={() => {
            setOriginal(null);
            setError("");
            onChange(null);
          }}
          className="inline-flex min-h-11 cursor-pointer items-center gap-2 text-sm text-body hover:underline"
        >
          <Trash2 size={15} />
          Remove photo
        </button>
      )}
      <p className="mt-3 text-sm text-body">JPG, PNG or WebP · Up to 5 MB</p>
      {error && (
        <p role="alert" className="mt-3 font-medium text-brand-700">
          {error}
        </p>
      )}
    </div>
  );
}
