import { AdminPage, AdminBtn } from "@/components/admin/ui";
import { Award, ShieldCheck } from "lucide-react";
import { readAwards } from "./data";
import { Submit } from "./submit";
import { sessionTime } from "@/lib/programmes";
export async function Awards({ staff }: { staff: boolean }) {
  const awards = await readAwards(staff);
  return (
    <AdminPage
      title="Certificates"
      hint={
        staff
          ? "Review completed courses before issuing certificates."
          : "Your completed masterclasses and verified achievements."
      }
    >
      {!awards ? (
        <p role="alert">Certificates unavailable. Please try again.</p>
      ) : !awards.length ? (
        <div className="rounded-xl border border-line bg-white p-8 text-center">
          <Award className="mx-auto size-12 text-brand-600" />
          <h2 className="my-4 text-xl font-semibold">
            {staff
              ? "No completed courses to review"
              : "Complete the required lessons to earn your first achievement"}
          </h2>
          <AdminBtn href={staff ? "/console/classes" : "/dashboard/classes"}>
            Masterclasses
          </AdminBtn>
        </div>
      ) : (
        <div className="grid gap-4 xl:grid-cols-2">
          {awards.map((a) => (
            <article
              key={a.id}
              className="overflow-hidden rounded-xl border border-line bg-white wrap-anywhere"
            >
              <div className="bg-night p-6 text-paper">
                <Award className="mb-4 size-9 text-mic-gold" />
                <p className="text-sm text-mic-gold">
                  Completed · {sessionTime(a.earned)}
                </p>
                <h2 className="my-2 text-2xl font-semibold">{a.title}</h2>
                {a.name}
              </div>
              <div className="flex flex-wrap items-center justify-between gap-4 p-5">
                <strong>
                  {a.revoked
                    ? "Revoked"
                    : a.code
                      ? "Issued"
                      : "Awaiting review"}
                </strong>
                {a.code && !a.revoked && (
                  <a
                    href={"/verify/" + a.code}
                    className="flex min-h-11 items-center gap-2 text-brand-600"
                  >
                    <ShieldCheck /> Verify
                  </a>
                )}
                {staff && !a.revoked ? (
                  <Submit
                    action={a.code ? "revoke" : "issue"}
                    id={a.id}
                    label={a.code ? "Revoke" : "Issue certificate"}
                    confirm={
                      a.code
                        ? "Permanently revoke this certificate?"
                        : undefined
                    }
                  />
                ) : (
                  !staff &&
                  a.code &&
                  !a.revoked && (
                    <a
                      className="rounded-lg bg-brand-600 px-4 py-3 text-paper"
                      href={"/dashboard/certificates/download?code=" + a.code}
                    >
                      Download PDF
                    </a>
                  )
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </AdminPage>
  );
}
