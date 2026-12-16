import Link from "next/link";
import { createPublicClient } from "@/lib/console-supabase/server";
import { connection } from "next/server";
import { sessionTime } from "@/lib/programmes";
export const metadata = {
  title: "Auditions | FutureFlip",
  description:
    "Find open Dance Plus and Rap Rampage auditions and apply for your season.",
};
export default async function Apply() {
  await connection();
  const { data } = await createPublicClient()
    .from("audition_calls")
    .select("*")
    .eq("closed", false)
    .gt("deadline", new Date().toISOString())
    .order("deadline");
  return (
    <section className="mx-auto max-w-3xl space-y-6 px-5 py-16 text-paper">
      <h1 className="text-4xl font-semibold">Auditions</h1>
      {!data ? (
        <p role="alert">Auditions are temporarily unavailable.</p>
      ) : !data.length ? (
        <p>No applications are open right now.</p>
      ) : (
        data.map((c) => (
          <article
            key={c.id}
            className="space-y-4 rounded-media bg-studio p-6 wrap-anywhere"
          >
            <p className="text-mic-gold">Apply by {sessionTime(c.deadline)}</p>
            <h2 className="text-2xl">{c.title}</h2>
            <p className="whitespace-pre-line">{c.brief}</p>
            <Link
              className="inline-block rounded-full bg-mic-gold px-6 py-3 font-semibold text-night"
              href={"/dashboard/auditions#" + c.id}
            >
              Apply as a member
            </Link>
          </article>
        ))
      )}
      <Link className="inline-block underline" href="/dashboard/auditions">
        My applications
      </Link>
    </section>
  );
}
