import Link from "next/link";
import { Wordmark } from "@/components/brand/Logo";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createPublicClient } from "@/lib/console-supabase/server";

export const metadata = {
  title: "Email updates",
  robots: { index: false, follow: false },
  referrer: "same-origin" as const,
};
async function unsubscribe(data: FormData) {
  "use server";
  const token = z.uuid().safeParse(data.get("token"));
  if (!token.success) redirect("/unsubscribe");
  const result = await createPublicClient().rpc("leave_mailing_list", {
    p_token: token.data,
  });
  if (result.error) redirect("/unsubscribe?retry=1&token=" + token.data);
  if (!result.data) redirect("/unsubscribe");
  revalidatePath("/console/newsletter");
  revalidatePath("/console");
  revalidatePath("/dashboard/notifications");
  redirect("/unsubscribe?done=1");
}
export default async function Unsubscribe({
  searchParams,
}: {
  searchParams: Promise<{ token?: string; done?: string; retry?: string }>;
}) {
  const params = await searchParams;
  const token = z.uuid().safeParse(params.token);
  return (
    <main className="mx-auto flex min-h-dvh max-w-xl flex-col justify-center gap-6 px-6">
      <Link href="/" className="text-xl font-semibold">
        <Wordmark>
          Future<span className="text-mic-gold">Flip</span>
        </Wordmark>
      </Link>
      <h1 className="text-3xl font-medium">
        {params.done === "1"
          ? "You’ve unsubscribed"
          : token.success
            ? "Stop email updates?"
            : "This link is invalid"}
      </h1>
      {token.success ? (
        <form action={unsubscribe}>
          <p className="mb-6 text-muted">
            This stops show and masterclass updates. You’ll still receive
            essential account emails.
          </p>
          <input type="hidden" name="token" value={token.data} />
          {params.retry && (
            <p role="alert">
              Could not save your preference. Please try again.
            </p>
          )}
          <button
            className="min-h-12 rounded-full bg-mic-gold px-6 font-semibold text-night"
            type="submit"
          >
            Unsubscribe
          </button>
        </form>
      ) : (
        <Link className="underline" href="/dashboard/notifications">
          Manage email updates
        </Link>
      )}
    </main>
  );
}
