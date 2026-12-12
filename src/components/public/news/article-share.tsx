"use client";

import { useState } from "react";
import { Check, Link2 } from "lucide-react";
import { FacebookIcon } from "@/components/icons/brands/facebook";
import { LinkedInIcon } from "@/components/icons/brands/linkedin";
import { WhatsAppIcon } from "@/components/icons/brands/whatsapp";
import { XIcon } from "@/components/icons/brands/x";
import { cn } from "@/lib/utils";

const controlClass =
  "inline-flex size-11 shrink-0 items-center justify-center rounded-pill text-paper transition hover:brightness-110";
const circleClass =
  "grid size-9 place-items-center rounded-pill ring-1 ring-inset ring-paper/15";

export function ArticleShare({ title, url }: { title: string; url: string }) {
  const [copyStatus, setCopyStatus] = useState<"idle" | "copied" | "manual">(
    "idle",
  );
  const encodedUrl = encodeURIComponent(url);
  const platforms = [
    {
      name: "Facebook",
      Icon: FacebookIcon,
      color: "bg-(--share-facebook)",
      href: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
    },
    {
      name: "X",
      Icon: XIcon,
      color: "bg-stage",
      href: `https://x.com/intent/tweet?url=${encodedUrl}&text=${encodeURIComponent(title)}`,
    },
    {
      name: "LinkedIn",
      Icon: LinkedInIcon,
      color: "bg-(--share-linkedin)",
      href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`,
    },
    {
      name: "WhatsApp",
      Icon: WhatsAppIcon,
      color: "bg-(--share-whatsapp)",
      href: `https://wa.me/?text=${encodeURIComponent(`${title}\n${url}`)}`,
    },
  ];

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(url);
      setCopyStatus("copied");
    } catch {
      setCopyStatus("manual");
    }
  }

  return (
    <div
      role="group"
      aria-label="Share this article"
      className="min-w-0 lg:text-right"
    >
      <div className="flex flex-wrap items-center gap-x-1 gap-y-0.5 lg:justify-end">
        <span className="w-full text-sm font-medium text-muted sm:mr-1 sm:w-auto lg:hidden">
          Share
        </span>
        {platforms.map(({ name, Icon, color, href }) => (
          <a
            key={name}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Share on ${name} (opens in a new tab)`}
            className={controlClass}
          >
            <span className={cn(circleClass, color)}>
              <Icon className="size-4" />
            </span>
          </a>
        ))}
        <button
          type="button"
          onClick={copyLink}
          aria-label="Copy article link"
          className={controlClass}
        >
          <span className={cn(circleClass, "bg-paper/10")}>
            {copyStatus === "copied" ? (
              <Check aria-hidden className="size-4" />
            ) : (
              <Link2 aria-hidden className="size-4" />
            )}
          </span>
        </button>
      </div>
      <p
        role="status"
        className={
          copyStatus === "idle" ? "sr-only" : "mt-2 text-sm text-muted"
        }
      >
        {copyStatus === "copied"
          ? "Link copied."
          : copyStatus === "manual"
            ? "Select and copy the article link below."
            : ""}
      </p>
      {copyStatus === "manual" ? (
        <input
          aria-label="Article link"
          readOnly
          value={url}
          onFocus={(event) => event.currentTarget.select()}
          className="mt-2 min-h-11 w-full max-w-md rounded-control border border-paper/25 bg-stage px-3 text-base text-paper"
        />
      ) : null}
    </div>
  );
}
