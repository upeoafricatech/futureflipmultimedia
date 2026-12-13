"use client";
import Link from "next/link";
import { useEffect, useState, useTransition } from "react";
import {
  ArrowUpRight,
  ChevronRight,
  Check,
  CloudUpload,
  Disc3,
  Save,
  MicVocal,
  Music2,
} from "lucide-react";
import { AdminBtn, inputClass } from "@/components/admin/ui";
import { cn } from "@/lib/utils";
import type { ShowSlug } from "@/lib/shows/schema";
import { Fields, type FieldsData } from "./fields";
import { saveShow } from "./actions";

type Page = {
  slug: ShowSlug;
  revision: number;
  hasDraft: boolean;
  publishedAt: string;
  content: Record<string, FieldsData>;
};
const sections: Record<string, string> = {
  hero: "Hero & search",
  about: "About the show",
  impact: "Impact & prize",
  achievements: "Studio & achievements",
  winners: "Seasons & winners",
  army: "Rap Rampage ARMY",
  gallery: "Cypher gallery",
  watch: "Watch & stream",
  schedule: "Schedule & prizes",
  follow: "Broadcast & social",
  join: "Call to action",
};
const names = { "rap-rampage": "Rap Rampage", "dance-plus": "Dance Plus" };

export function ShowEditor({ pages }: { pages: Page[] }) {
  const [selected, select] = useState(pages[0].slug);
  return (
    <>
      <div className="flex gap-4 border-b border-line sm:gap-7">
        {pages.map(({ slug }) => {
          const Icon = slug === "rap-rampage" ? MicVocal : Music2;
          return (
            <button
              key={slug}
              type="button"
              aria-pressed={selected === slug}
              onClick={() => select(slug)}
              className={cn(
                "flex min-h-12 items-center gap-2 border-b-2 text-sm font-semibold sm:text-base",
                slug === selected
                  ? "border-brand-500 text-brand-600"
                  : "border-transparent text-body hover:text-ink-900",
              )}
            >
              <Icon size={18} />
              {names[slug]}
            </button>
          );
        })}
      </div>
      {pages.map((page) => (
        <div hidden={page.slug !== selected} key={page.slug}>
          <Editor page={page} />
        </div>
      ))}
    </>
  );
}

function Editor({ page }: { page: Page }) {
  const [section, setSection] = useState("hero");
  const [content, setContent] = useState(page.content);
  const [revision, setRevision] = useState(page.revision);
  const [draft, setDraft] = useState(page.hasDraft);
  const [date, setDate] = useState(page.publishedAt);
  const [dirty, setDirty] = useState(false);
  const [message, setMessage] = useState("");
  const [busy, start] = useTransition();
  useEffect(() => {
    if (!dirty) return;
    function warn(e: BeforeUnloadEvent) {
      e.preventDefault();
      e.returnValue = true;
    }
    window.addEventListener("beforeunload", warn);
    function guard(event: MouseEvent) {
      const link =
        event.target instanceof Element ? event.target.closest("a") : null;
      if (
        !link ||
        link.target === "_blank" ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey ||
        event.defaultPrevented
      )
        return;
      if (
        !window.confirm(
          "Leave " + names[page.slug] + " without saving your changes?",
        )
      ) {
        event.preventDefault();
        event.stopPropagation();
      }
    }
    document.addEventListener("click", guard, true);
    return () => {
      window.removeEventListener("beforeunload", warn);
      document.removeEventListener("click", guard, true);
    };
  }, [dirty, page.slug]);
  function save(publish: boolean) {
    if (
      publish &&
      !window.confirm(
        "Publish all changes to " +
          names[page.slug] +
          "? Visitors will see this version immediately.",
      )
    )
      return;
    start(async () => {
      try {
        const result = await saveShow({
          slug: page.slug,
          content,
          revision,
          publish,
        });
        if (result.error || !result.revision) {
          if (result.section && result.section in content)
            setSection(result.section);
          setMessage(result.error || "Unable to save.");
          return;
        }
        setRevision(result.revision);
        setDate(result.publishedAt);
        setDraft(!publish);
        setDirty(false);
        setMessage("");
      } catch {
        setMessage(
          "Connection interrupted. Check the saved version before trying again.",
        );
      }
    });
  }
  const keys = Object.keys(content);
  const url = (process.env.NEXT_PUBLIC_SITE_URL || "") + "/" + page.slug;
  return (
    <>
      <div className="sticky top-14 z-10 flex flex-wrap items-center justify-between gap-2 border-b border-line bg-surface-2 py-3">
        <div className="flex items-center gap-2 text-sm font-medium">
          {dirty || draft ? <Disc3 size={16} /> : <Check size={16} />}
          <span role="status">
            {dirty ? "Unsaved edits" : draft ? "Draft saved" : "Published"}
          </span>
          <a
            className="ml-2 inline-flex items-center gap-1 text-brand-600 hover:underline"
            href={url}
            target="_blank"
            rel="noopener noreferrer"
          >
            View live <ArrowUpRight size={15} />
          </a>
        </div>
        <div className="flex gap-2">
          <AdminBtn
            className="h-11"
            icon={<Save />}
            disabled={busy || !dirty}
            variant="ghost"
            onClick={() => save(false)}
          >
            Save draft
          </AdminBtn>
          <AdminBtn
            className="h-11"
            icon={<CloudUpload />}
            pending={busy}
            disabled={busy || (!dirty && !draft)}
            onClick={() => save(true)}
          >
            Publish
          </AdminBtn>
        </div>
        {message && (
          <p className="w-full text-sm text-red-700" role="alert">
            {message}
          </p>
        )}
      </div>
      <div className="mt-5 grid min-w-0 items-start gap-4 xl:grid-cols-[13rem_minmax(0,1fr)] xl:gap-7">
        <nav
          className="hidden xl:sticky xl:top-36 xl:grid xl:gap-1"
          aria-label="Page sections"
        >
          {keys.map((key) => (
            <button
              key={key}
              type="button"
              aria-current={section === key ? "true" : undefined}
              onClick={() => {
                setSection(key);
                window.scrollTo(0, 0);
              }}
              className={cn(
                "flex min-h-11 items-center justify-between gap-1 rounded-lg px-3 text-left text-sm font-medium transition-colors",
                section === key
                  ? "bg-pl-purple text-paper"
                  : "text-body hover:bg-white",
              )}
            >
              {sections[key]}
              {section === key && (
                <ChevronRight
                  aria-hidden
                  className="size-4 shrink-0 text-mic-gold"
                />
              )}
            </button>
          ))}
          <span className="mt-3 border-t border-line px-3 pt-3 text-xs text-muted">
            Last published {date.slice(0, 10)}
          </span>
        </nav>
        <select
          className={cn(
            inputClass,
            "border-brand-600 bg-brand-100 text-brand-800 xl:hidden",
          )}
          aria-label="Page section"
          value={section}
          onChange={(e) => setSection(e.target.value)}
        >
          {keys.map((key) => (
            <option value={key} key={key}>
              {sections[key]}
            </option>
          ))}
        </select>
        <fieldset
          disabled={busy}
          className="min-w-0 rounded-xl border border-line bg-white p-4 sm:p-6"
        >
          <h2 className="mb-5 border-b border-line pb-4 text-xl font-semibold">
            {sections[section]}
          </h2>
          {["schedule", "winners"].includes(section) && (
            <Link
              href="/console/contestants"
              className="mb-4 inline-flex items-center gap-1 text-sm font-medium text-brand-600 hover:underline"
            >
              Manage contestants <ArrowUpRight size={15} />
            </Link>
          )}
          <Fields
            key={section}
            data={content[section]}
            dance={page.slug === "dance-plus"}
            onChange={(next) => {
              setDirty(true);
              setMessage("");
              setContent({ ...content, [section]: next });
            }}
          />
        </fieldset>
      </div>
    </>
  );
}
