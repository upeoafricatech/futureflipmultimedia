import { AdminPage, AdminBtn, inputClass } from "@/components/admin/ui";
import { sessionTime } from "@/lib/programmes";
import { shows } from "@/lib/voting";
import { access } from "./data";
import { Submit } from "./submit";
import { showSeasons } from "@/lib/show-seasons";
import { MicVocal } from "lucide-react";
export async function Auditions({ staff }: { staff: boolean }) {
  const db = await access(staff, "auditions");
  const [calls, entries, pages] = await Promise.all([
    db
      .from("audition_calls")
      .select("*")
      .order("deadline", { ascending: false }),
    db
      .from("audition_entries")
      .select("*")
      .order("submitted", { ascending: false }),
    staff ? db.from("show_pages").select("slug,published,draft") : null,
  ]);
  if (!calls.data || !entries.data || pages?.error)
    return <p role="alert">Auditions unavailable. Refresh to try again.</p>;
  const seasons = showSeasons(pages?.data ?? []).filter(
    (s) =>
      s.live &&
      !calls.data.some((c) => c.season_id === s.id && c.show_slug === s.slug),
  );
  const now = new Date().toISOString();
  const list = calls.data.filter(
    (c) =>
      staff ||
      (!c.closed && Date.parse(c.deadline) > Date.parse(now)) ||
      entries.data.some((e) => e.call_id === c.id),
  );
  return (
    <AdminPage
      title="Auditions"
      hint={
        staff
          ? "Open applications and manage selection by season."
          : "Apply once per season and follow your progress here."
      }
    >
      <div className="space-y-5">
        {staff && (
          <details className="rounded-xl border border-line bg-white p-5">
            <summary className="cursor-pointer py-2 font-semibold text-brand-600">
              Open applications
            </summary>
            {!seasons.length ? (
              <AdminBtn href="/console/shows">Manage seasons</AdminBtn>
            ) : (
              <Submit action="create" label="Publish call">
                <select
                  aria-label="Season"
                  name="season"
                  className={inputClass}
                >
                  {seasons.map((s) => (
                    <option key={s.id} value={s.slug + "/" + s.id}>
                      {shows[s.slug]} · {s.label}
                    </option>
                  ))}
                </select>
                <label>
                  Title
                  <input
                    required
                    name="title"
                    minLength={3}
                    maxLength={100}
                    className={inputClass}
                  />
                </label>
                <label>
                  Eligibility and instructions
                  <textarea
                    required
                    name="brief"
                    minLength={5}
                    maxLength={1500}
                    className={inputClass}
                  />
                </label>
                <label>
                  Deadline (GMT)
                  <input
                    required
                    type="datetime-local"
                    name="deadline"
                    className={inputClass}
                  />
                </label>
              </Submit>
            )}
          </details>
        )}
        {!list.length && (
          <div className="rounded-xl border border-line bg-white p-8 text-center">
            <MicVocal className="mx-auto mb-4 size-10 text-brand-600" />
            No open calls or applications yet.
          </div>
        )}
        {list.map((call) => {
          const rows = entries.data.filter((e) => e.call_id === call.id);
          const open =
            !call.closed && Date.parse(call.deadline) > Date.parse(now);
          return (
            <article
              id={call.id}
              key={call.id}
              className="overflow-hidden rounded-xl border border-line bg-white wrap-anywhere"
            >
              <div className="bg-night p-5 text-paper">
                <p className="text-sm text-mic-gold">
                  {shows[call.show_slug as keyof typeof shows]} ·{" "}
                  {open ? "Apply by " + sessionTime(call.deadline) : "Closed"}
                </p>
                <h2 className="my-2 text-2xl font-semibold">{call.title}</h2>
                <p className="whitespace-pre-line">{call.brief}</p>
              </div>
              <div className="divide-y divide-line px-5">
                {staff && (
                  <div className="flex flex-wrap items-center justify-between gap-3 py-4">
                    <strong>Applications ({rows.length})</strong>
                    {open && (
                      <Submit
                        action="close"
                        id={call.id}
                        label="Close applications"
                        confirm="Close this call permanently?"
                      />
                    )}
                  </div>
                )}
                {!staff && open && !rows.length && (
                  <div className="py-5">
                    <Submit
                      action="apply"
                      id={call.id}
                      label="Submit application"
                    >
                      <label>
                        Stage or team name
                        <input
                          className={inputClass}
                          name="name"
                          required
                          minLength={2}
                          maxLength={80}
                        />
                      </label>
                      <label>
                        YouTube performance link
                        <input
                          className={inputClass}
                          type="url"
                          name="video"
                          required
                          placeholder="https://youtu.be/…"
                        />
                      </label>
                      <label>
                        Introduce your act
                        <textarea
                          className={inputClass}
                          required
                          minLength={5}
                          maxLength={1200}
                          name="statement"
                        />
                      </label>
                      <label>
                        <input
                          required
                          name="consent"
                          type="checkbox"
                          value="yes"
                        />{" "}
                        I have permission to share this performance for private
                        review and meet the eligibility requirements.
                      </label>
                    </Submit>
                  </div>
                )}
                {rows.map((e) => (
                  <section key={e.id} className="space-y-3 py-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-lg font-semibold">{e.stage_name}</h3>
                      <span className="rounded-full bg-surface-2 px-3 py-2 font-semibold text-brand-600 capitalize">
                        {e.status}
                      </span>
                    </div>
                    <p className="text-sm text-body">
                      {sessionTime(e.submitted)}
                    </p>
                    <p>{e.statement}</p>
                    <a
                      className="inline-block py-2 text-brand-600 underline"
                      href={"https://youtu.be/" + e.video}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Watch performance
                    </a>
                    {e.audition_at && (
                      <p className="rounded-lg bg-surface-2 p-4">
                        <strong>{sessionTime(e.audition_at)}</strong>
                        <br />
                        {e.details}
                      </p>
                    )}
                    {staff && e.status === "selected" && (
                      <AdminBtn
                        href={
                          "/console/contestants?season=" +
                          call.season_id +
                          "&application=" +
                          e.id
                        }
                      >
                        Manage lineup
                      </AdminBtn>
                    )}
                    {["submitted", "shortlisted", "invited"].includes(
                      e.status,
                    ) &&
                      (staff ? (
                        <div className="flex flex-wrap items-start gap-3">
                          {e.status !== "submitted" && (
                            <details className="w-full">
                              <summary className="cursor-pointer py-3 font-semibold text-brand-600">
                                {e.status === "invited"
                                  ? "Reschedule"
                                  : "Invite to audition"}
                              </summary>
                              <Submit
                                action="invited"
                                id={e.id}
                                label="Save invitation"
                              >
                                <input
                                  type="hidden"
                                  name="previous"
                                  value={e.status}
                                />
                                <label>
                                  Audition (GMT)
                                  <input
                                    className={inputClass}
                                    type="datetime-local"
                                    name="at"
                                    required
                                  />
                                </label>
                                <label>
                                  Venue and instructions
                                  <textarea
                                    className={inputClass}
                                    name="details"
                                    required
                                    minLength={3}
                                    maxLength={500}
                                  />
                                </label>
                              </Submit>
                            </details>
                          )}
                          {e.status !== "shortlisted" && (
                            <Submit
                              action={
                                e.status === "submitted"
                                  ? "shortlisted"
                                  : "selected"
                              }
                              id={e.id}
                              label={
                                e.status === "submitted"
                                  ? "Shortlist"
                                  : "Select contestant"
                              }
                            >
                              <input
                                type="hidden"
                                name="previous"
                                value={e.status}
                              />
                            </Submit>
                          )}
                          <Submit
                            action="declined"
                            label="Decline"
                            confirm="Decline this application?"
                            id={e.id}
                          >
                            <input
                              type="hidden"
                              name="previous"
                              value={e.status}
                            />
                          </Submit>
                        </div>
                      ) : (
                        <Submit
                          action="withdrawn"
                          id={e.id}
                          label="Withdraw"
                          confirm="Withdraw permanently? You cannot reapply this season."
                        />
                      ))}
                  </section>
                ))}
              </div>
            </article>
          );
        })}
      </div>
    </AdminPage>
  );
}
