import { createPublicClient } from "@/lib/console-supabase/server";
import { connection } from "next/server";
import { z } from "zod";
import { sessionTime } from "@/lib/programmes";
import { ShieldCheck, ShieldX } from "lucide-react";
export const metadata = {
  title: "Verify certificate",
  robots: { index: false, follow: false },
};
export default async function Verify({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  await connection();
  const code = z.uuid().safeParse((await params).code).data;
  const response = code
    ? await createPublicClient().rpc("verify_award", { p_code: code })
    : null;
  const award = z
    .object({ title: z.string(), recipient: z.string(), issued: z.string() })
    .safeParse(response?.data).data;
  return (
    <section className="mx-auto max-w-xl px-5 py-20 text-paper">
      <div className="space-y-4 rounded-media bg-studio p-8 wrap-anywhere">
        {award ? (
          <>
            <ShieldCheck className="size-12 text-mic-gold" />
            <h1 className="text-3xl">Verified certificate</h1>
            <h2 className="text-xl">{award.title}</h2>
            <p>Recipient initial · {award.recipient}</p>
            <p>Issued {sessionTime(award.issued)}</p>
          </>
        ) : (
          <>
            <ShieldX />
            <h1 className="text-2xl">
              {response?.error
                ? "Verification temporarily unavailable"
                : "Certificate invalid or revoked"}
            </h1>
          </>
        )}
      </div>
    </section>
  );
}
