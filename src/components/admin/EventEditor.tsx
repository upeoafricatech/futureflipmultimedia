"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { AdminBtn, Field, Panel, inputClass } from "@/components/admin/ui";
import { FileField } from "@/components/admin/FileField";
import { GalleryField } from "@/components/admin/events/GalleryField";
import {
  SpeakersEditor,
  type SpeakerDraft,
} from "@/components/admin/events/SpeakersEditor";
import {
  AgendaEditor,
  type AgendaDraft,
} from "@/components/admin/events/AgendaEditor";

import { WizardSteps } from "@/components/admin/WizardSteps";
import { RichEditor } from "@/components/admin/blog/RichEditor";
import { toHtml } from "@/components/blog/analysis";
import {
  fromFreetownInput,
  toFreetownInput,
} from "@/components/admin/events/time";
import { newKey } from "@/components/admin/events/RowTools";
import {
  EVENT_CATEGORIES,
  EVENT_MODES,
  parseAgenda,
  parseSpeakers,
  formatEventWhen,
} from "@/components/events/utils";
import { slugify } from "@/lib/constants";
import type { Event } from "@/lib/cms";
import { saveEvent } from "@/app/console/(console)/events/actions";
import {
  publicationState,
  eventSchema,
  type EventInput,
} from "@/lib/event-schedule";
import { Admission } from "./events/Admission";
import type { Offline } from "@/lib/offline";
import { ticketTiers, tiers, ticketCheckoutMethods } from "@/lib/tickets";
const STEPS = ["Details", "Schedule", "Tickets", "Lineup", "Publish"];
export function EventEditor({
  initial,
  offline,
  online,
}: {
  initial?: Event;
  offline: Offline;
  online: import("@/lib/offline").Online;
}) {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [items, setItems] = useState(() => tiers(initial?.ticket_tiers));
  const methods = initial?.ticket_methods ?? [];
  const note = initial?.ticket_instructions ?? "";
  const globalMethods = ticketCheckoutMethods(
    methods,
    !!initial?.ticket_demo,
    online,
    note,
    offline,
  );
  const [title, setTitle] = useState(initial?.title ?? "");
  const [slug, setSlug] = useState(initial?.slug ?? "");
  const [category, setCategory] = useState(initial?.category ?? "");
  const [summaryText, setSummaryText] = useState(initial?.summary ?? "");
  const [body, setBody] = useState(initial?.body ?? "");
  const [startsAt, setStartsAt] = useState(() =>
    toFreetownInput(initial?.starts_at),
  );
  const [undated, setUndated] = useState(!!initial && !initial.starts_at);
  const [endsAt, setEndsAt] = useState(toFreetownInput(initial?.ends_at));
  const [regCloses, setRegCloses] = useState(
    toFreetownInput(initial?.registration_closes_at),
  );
  const [mode, setMode] = useState(initial?.mode ?? "in_person");
  const [venue, setVenue] = useState(initial?.venue ?? "");
  const [cover, setCover] = useState(initial?.cover_path ?? "");
  const [gallery, setGallery] = useState<string[]>(initial?.gallery ?? []);
  const [speakers, setSpeakers] = useState<SpeakerDraft[]>(() =>
    parseSpeakers(initial?.speakers).map((s) => ({
      key: newKey(),
      name: s.name,
      role: s.role,
      photo_path: s.photo_path ?? "",
    })),
  );
  const [agenda, setAgenda] = useState<AgendaDraft[]>(() =>
    parseAgenda(initial?.agenda).map((a) => ({
      key: newKey(),
      time: a.time,
      title: a.title,
      detail: a.detail ?? "",
    })),
  );

  const [actionUrl, setActionUrl] = useState(initial?.action_url ?? "");
  const [cancelled, setCancelled] = useState(initial?.cancelled ?? false);
  const [metaTitle, setMetaTitle] = useState(initial?.meta_title ?? "");
  const [metaDescription, setMetaDescription] = useState(
    initial?.meta_description ?? "",
  );
  const [publication, setPublication] = useState<EventInput["publication"]>(
    () => publicationState(initial?.published_at ?? null),
  );
  const [when, setWhen] = useState(
    publication === "scheduled" ? toFreetownInput(initial?.published_at) : "",
  );
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const start = undated ? null : fromFreetownInput(startsAt),
    end = undated ? null : fromFreetownInput(endsAt);
  function ticketsValid() {
    const parsed = ticketTiers.safeParse(items);
    if (parsed.success) return true;
    const issue = parsed.error.issues[0];
    const tier = items[Number(issue.path[0])];
    setStep(2);
    setError(
      (tier?.name ? tier.name + " · " : "") +
        (issue.path.includes("limit")
          ? "Enter a whole ticket quantity between 1 and 1,000,000"
          : issue.path.includes("price")
            ? "Enter a price in SLE or zero for free entry"
            : issue.message),
    );
    return false;
  }
  function go(next: number) {
    setError("");
    if (next > step && (!title.trim() || !slug)) {
      setStep(0);
      setError("Add a title and slug");
      return;
    }
    if (
      next > step &&
      next > 1 &&
      !undated &&
      (!start || (end && end <= start))
    ) {
      setStep(1);
      setError("Check the start and end times");
      return;
    }
    if (next > 2 && !undated && !ticketsValid()) return;
    setStep(next);
    window.scrollTo(0, 0);
  }
  async function save(status: EventInput["publication"]) {
    if (!undated && !start) {
      setStep(1);
      setError("Set a start time or choose Date to be announced");
      return;
    }
    if (!undated && !ticketsValid()) return;
    const parsed = eventSchema.safeParse({
      title,
      slug,
      category,
      body,
      summary: summaryText,
      mode,
      venue,
      cover_path: cover,
      gallery,
      speakers,
      agenda,
      starts_at: start,
      ends_at: end,
      registration_closes_at: undated ? null : fromFreetownInput(regCloses),
      ticket_methods: items.some((t) => t.price > 0) ? globalMethods : [],
      ticket_tiers: items,
      ticket_instructions: items.some((t) => t.price > 0)
        ? offline !== null &&
          globalMethods.some((m) => m !== "Monime" && m !== "Orange Web") &&
          !initial?.ticket_demo
          ? "See payment instructions at checkout."
          : note
        : "",
      action_url: actionUrl,
      cancelled,
      meta_title: metaTitle,
      meta_description: metaDescription,
      publication: status,
      publishAt: fromFreetownInput(when),
    });
    if (!parsed.success) {
      const issue = parsed.error.issues[0];
      setError([issue.path[0], issue.message].filter(Boolean).join(" · "));
      return;
    }
    setBusy(true);
    setError("");
    try {
      const result = await saveEvent(initial?.id ?? null, parsed.data);
      if (result.error) {
        setError(result.error);
        setBusy(false);
        return;
      }
      router.replace("/console/events");
      router.refresh();
    } catch {
      setError("Unable to save. Try again.");
      setBusy(false);
    }
  }
  return (
    <div className="space-y-6">
      <WizardSteps steps={STEPS} current={step} onPick={go} />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div className="min-w-0 space-y-6">
          {step === 0 ? (
            <Panel title="Details">
              <div className="space-y-4">
                <Field label="Title">
                  <input
                    className={inputClass}
                    value={title}
                    onChange={(e) => {
                      setTitle(e.target.value);
                      if (!initial) setSlug(slugify(e.target.value));
                    }}
                  />
                </Field>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Slug">
                    <input
                      className={inputClass}
                      value={slug}
                      onChange={(e) => setSlug(slugify(e.target.value))}
                    />
                  </Field>
                  <Field label="Category">
                    <input
                      className={inputClass}
                      list="event-categories"
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                    />
                    <datalist id="event-categories">
                      {EVENT_CATEGORIES.map((c) => (
                        <option key={c} value={c} />
                      ))}
                    </datalist>
                  </Field>
                </div>
                <Field label="Summary">
                  <textarea
                    className={inputClass + " min-h-20"}
                    value={summaryText}
                    onChange={(e) => setSummaryText(e.target.value)}
                  />
                </Field>
                <div>
                  <p className="mb-1.5 text-[13px] font-medium text-ink-900">
                    Description
                  </p>
                  <RichEditor initialHtml={toHtml(body)} onChange={setBody} />
                </div>
              </div>
            </Panel>
          ) : null}

          {step === 1 ? (
            <>
              <Panel title="Schedule" meta="Freetown time (GMT)">
                <label className="flex min-h-11 items-center gap-2 text-sm font-medium">
                  <input
                    type="checkbox"
                    className="size-5 accent-brand-600"
                    checked={undated}
                    disabled={!!items.length || !!initial?.ticket_demo}
                    onChange={(e) => setUndated(e.target.checked)}
                  />
                  Date to be announced
                </label>
                {items.length > 0 && (
                  <p className="text-xs text-body">
                    Ticketed events need a confirmed date.
                  </p>
                )}
                {undated ? (
                  <p className="text-sm text-body">
                    Registration and ticket sales will stay closed until you add
                    a date.
                  </p>
                ) : (
                  <>
                    <div className="grid gap-4 md:grid-cols-2">
                      <Field label="Starts">
                        <input
                          className={inputClass}
                          type="datetime-local"
                          value={startsAt}
                          onChange={(e) => setStartsAt(e.target.value)}
                        />
                      </Field>
                      <Field label="Ends">
                        <input
                          className={inputClass}
                          type="datetime-local"
                          value={endsAt}
                          onChange={(e) => setEndsAt(e.target.value)}
                        />
                      </Field>
                      <Field label="Registration closes">
                        <input
                          className={inputClass}
                          type="datetime-local"
                          value={regCloses}
                          onChange={(e) => setRegCloses(e.target.value)}
                        />
                      </Field>
                    </div>
                  </>
                )}
              </Panel>

              <Panel title="Place">
                <div className="grid gap-4 sm:grid-cols-[180px_minmax(0,1fr)]">
                  <Field label="Mode">
                    <select
                      className={inputClass}
                      value={mode}
                      onChange={(e) => setMode(e.target.value)}
                    >
                      {EVENT_MODES.map((m) => (
                        <option key={m.value} value={m.value}>
                          {m.label}
                        </option>
                      ))}
                    </select>
                  </Field>
                  <Field label={mode === "online" ? "Platform" : "Venue"}>
                    <input
                      className={inputClass}
                      value={venue}
                      placeholder={
                        mode === "online"
                          ? "YouTube"
                          : "Blackhall Road, Freetown"
                      }
                      onChange={(e) => setVenue(e.target.value)}
                    />
                  </Field>
                </div>
                <Field label="Registration or viewing link (optional)">
                  <input
                    className={inputClass}
                    value={actionUrl}
                    placeholder="/watch/live"
                    onChange={(e) => setActionUrl(e.target.value)}
                  />
                </Field>
              </Panel>
            </>
          ) : null}

          {step === 2 && undated && (
            <Panel title="Tickets">
              <p className="text-sm text-body">
                No tickets yet. Add a date under Schedule to set up admission.
              </p>
            </Panel>
          )}
          {step === 2 && !undated && (
            <Admission
              globalMethods={globalMethods}
              items={items}
              onChange={setItems}
              demo={!!initial?.ticket_demo}
            />
          )}
          {step === 3 ? (
            <>
              <Panel title="Media">
                <div className="space-y-5">
                  <FileField
                    label="Cover"
                    folder="events"
                    value={cover}
                    onChange={setCover}
                    accept="image/*"
                  />
                  <GalleryField value={gallery} onChange={setGallery} />
                </div>
              </Panel>

              <Panel title="Speakers">
                <SpeakersEditor value={speakers} onChange={setSpeakers} />
              </Panel>

              <Panel title="Agenda">
                <AgendaEditor value={agenda} onChange={setAgenda} />
              </Panel>
            </>
          ) : null}

          {step === 4 && (
            <Panel title="Publication">
              <div className="space-y-4">
                <Field label="Visibility">
                  <select
                    className={inputClass}
                    value={publication}
                    onChange={(e) =>
                      setPublication(
                        e.target.value as EventInput["publication"],
                      )
                    }
                  >
                    <option value="draft">Draft</option>
                    <option value="published">Published</option>
                    <option value="scheduled">Schedule publication</option>
                  </select>
                </Field>
                {publication === "scheduled" && (
                  <Field label="Publish at (GMT)">
                    <input
                      type="datetime-local"
                      className={inputClass}
                      value={when}
                      onChange={(e) => setWhen(e.target.value)}
                    />
                  </Field>
                )}
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={cancelled}
                    onChange={(e) => setCancelled(e.target.checked)}
                  />
                  Show as cancelled
                </label>
                <details>
                  <summary className="cursor-pointer text-sm font-medium">
                    Search & sharing
                  </summary>
                  <Field label="SEO title">
                    <input
                      className={inputClass}
                      value={metaTitle}
                      onChange={(e) => setMetaTitle(e.target.value)}
                    />
                  </Field>
                  <Field label="Search description">
                    <textarea
                      className={inputClass}
                      value={metaDescription}
                      onChange={(e) => setMetaDescription(e.target.value)}
                    />
                  </Field>
                </details>
              </div>
            </Panel>
          )}
        </div>
        <aside className="min-w-0 lg:sticky lg:top-6">
          <Panel title="Event summary">
            <div className="space-y-4 text-sm text-body wrap-anywhere">
              <h2 className="text-lg font-semibold text-ink-900">
                {title || "Untitled event"}
              </h2>
              <p>{formatEventWhen(start, end)}</p>
              <p>{venue}</p>
              {step === 4 && (
                <p className="text-xs">
                  {publication === "draft"
                    ? "Visible only to staff"
                    : "Members see this in Notifications once published. Newsletters are sent separately."}
                </p>
              )}
              {error && (
                <p role="alert" className="text-red-700">
                  {error}
                </p>
              )}
              <div className="flex flex-wrap gap-2">
                {step > 0 && (
                  <AdminBtn
                    disabled={busy}
                    variant="ghost"
                    onClick={() => go(step - 1)}
                  >
                    Back
                  </AdminBtn>
                )}
                {step < 4 ? (
                  <AdminBtn onClick={() => go(step + 1)}>Continue</AdminBtn>
                ) : (
                  <AdminBtn pending={busy} onClick={() => save(publication)}>
                    {publication === "draft"
                      ? "Save draft"
                      : publication === "scheduled"
                        ? "Schedule"
                        : initial?.published_at
                          ? "Save changes"
                          : "Publish"}
                  </AdminBtn>
                )}
              </div>
              {step < 4 && (start || undated) && !initial?.published_at && (
                <AdminBtn
                  variant="ghost"
                  pending={busy}
                  onClick={() => save("draft")}
                >
                  Save draft
                </AdminBtn>
              )}
            </div>
          </Panel>
        </aside>
      </div>
    </div>
  );
}
