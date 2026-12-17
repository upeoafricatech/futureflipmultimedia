import { Fragment } from "react";
import { PreviewProvider, PreviewButton, PreviewPanel } from "./preview-panel";
import Link from "next/link";
import { z } from "zod";
import { Award, Plus, Search, ShieldCheck, Clock, Ban } from "lucide-react";
import {
  AdminPage,
  AdminBtn,
  FilterTabs,
  Pill,
  inputClass,
} from "@/components/admin/ui";
import { Submit } from "@/components/opportunities/submit";
import { readRegister, status } from "./register";
import { company } from "@/lib/content";

const root = "/console/certificates";
const labels = {
  all: "All",
  pending: "Ready to issue",
  issued: "Issued",
  revoked: "Revoked",
};
const date = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "medium",
  timeZone: "Africa/Freetown",
});
const link =
  "inline-flex min-h-9 items-center gap-1.5 text-sm font-medium text-brand-700 hover:underline";
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const creating = params.mode === "create";
  const filter = creating
    ? "pending"
    : status.catch("all").parse(params.status);
  const q = z.string().trim().max(120).catch("").parse(params.q);
  const page = z.coerce
    .number()
    .int()
    .min(1)
    .max(1000000)
    .catch(1)
    .parse(params.page);
  const register = await readRegister({
    p_status: filter,
    p_query: q,
    p_page: page,
  });
  const total = register?.counts[filter] ?? 0;
  const pages = Math.max(1, Math.ceil(total / 25));
  function href(tab: string, n = 1, create = false) {
    const search = new URLSearchParams({ status: tab, page: String(n) });
    if (q) search.set("q", q);
    if (create) search.set("mode", "create");
    return root + "?" + search;
  }
  return (
    <PreviewProvider key={href(filter, page, creating)}>
      <AdminPage
        title={creating ? "Create certificate" : "Certificates"}
        hint={
          creating
            ? "Choose a learner who completed a confirmed masterclass. Preview the certificate before issuing it."
            : undefined
        }
        action={
          <div className="flex flex-wrap items-center gap-4">
            <PreviewButton />
            {creating ? (
              <AdminBtn href={root} variant="ghost">
                Back to register
              </AdminBtn>
            ) : (
              <AdminBtn href={root + "?mode=create"} icon={<Plus />}>
                Create certificate
              </AdminBtn>
            )}
          </div>
        }
      >
        <PreviewPanel />
        {!register ? (
          <p role="alert">
            Certificate register unavailable. Please try again.
          </p>
        ) : (
          <>
            <div className="mb-5 flex min-w-0 flex-wrap items-center justify-between gap-3">
              {!creating && (
                <FilterTabs
                  active={filter}
                  items={status.options.map((id) => ({
                    id,
                    label: labels[id],
                    href: href(id),
                    count: register.counts[id],
                  }))}
                />
              )}
              <form
                action={root}
                className="flex w-full min-w-0 items-center gap-2 sm:w-auto"
              >
                <input type="hidden" name="status" value={filter} />
                {creating && <input type="hidden" name="mode" value="create" />}
                <input
                  aria-label="Search certificates"
                  className={inputClass + " min-w-0 flex-1 sm:w-72"}
                  type="search"
                  defaultValue={q}
                  maxLength={120}
                  name="q"
                  placeholder="Name, email, course or code"
                />
                <AdminBtn type="submit" variant="ghost" icon={<Search />}>
                  Search
                </AdminBtn>
                {q && (
                  <Link
                    className={link}
                    href={
                      root + (creating ? "?mode=create" : "?status=" + filter)
                    }
                  >
                    Clear
                  </Link>
                )}
              </form>
            </div>
            <div className="overflow-x-auto rounded-md border border-line bg-white">
              <table className="w-full text-left text-sm text-ink-900 max-lg:block">
                <caption className="sr-only">Masterclass certificates</caption>
                <thead className="bg-surface-2 text-xs tracking-wide text-body uppercase max-lg:sr-only">
                  <tr>
                    {["Recipient", "Masterclass", "Status", "Actions"].map(
                      (h) => (
                        <th key={h} scope="col" className="px-4 py-3">
                          {h}
                        </th>
                      ),
                    )}
                  </tr>
                </thead>
                <tbody className="divide-y divide-line max-lg:block">
                  {register.rows.map((a) => {
                    const Icon = a.revoked ? Ban : a.code ? ShieldCheck : Clock;
                    return (
                      <Fragment key={a.id}>
                        <tr className="hover:bg-surface-2 max-lg:grid max-lg:gap-2 max-lg:py-4 max-lg:[&>*]:py-0">
                          <th
                            scope="row"
                            className="px-4 py-4 font-semibold wrap-anywhere lg:min-w-48"
                          >
                            {a.name}
                            <span className="mt-1 block text-xs font-normal text-body">
                              {a.email}
                            </span>
                          </th>
                          <td className="px-4 py-4 wrap-anywhere lg:min-w-44">
                            {a.title}
                            <span className="mt-1 block text-xs text-body">
                              Completed {date.format(new Date(a.earned))}
                            </span>
                          </td>
                          <td className="px-4 py-4 whitespace-nowrap">
                            <Pill
                              tone={
                                a.revoked
                                  ? "danger"
                                  : a.code
                                    ? "success"
                                    : "warning"
                              }
                            >
                              <Icon className="mr-1 size-3.5" />
                              {labels[a.status]}
                            </Pill>
                            {(a.revoked || a.issued) && (
                              <span className="mt-1 block text-xs text-body">
                                {date.format(new Date(a.revoked || a.issued!))}
                              </span>
                            )}
                          </td>
                          <td className="px-4 py-4">
                            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 lg:min-w-52">
                              <PreviewButton id={a.id} />
                              {a.code && !a.revoked && (
                                <a
                                  href={company.domain + "/verify/" + a.code}
                                  target="_blank"
                                  rel="noopener"
                                  className={link}
                                >
                                  Verify
                                </a>
                              )}
                              {!a.revoked && (
                                <Submit
                                  action={a.code ? "revoke" : "issue"}
                                  id={a.id}
                                  label={
                                    a.code ? "Revoke" : "Issue certificate"
                                  }
                                  confirm={
                                    (a.code
                                      ? "Permanently revoke the certificate for "
                                      : "Issue a certificate to ") +
                                    a.name +
                                    " (" +
                                    a.email +
                                    ") for " +
                                    a.title +
                                    "?"
                                  }
                                  variant={a.code ? "ghost" : "primary"}
                                />
                              )}
                            </div>
                          </td>
                        </tr>
                        <PreviewPanel award={a} />
                      </Fragment>
                    );
                  })}
                  {!register.rows.length && (
                    <tr>
                      <td colSpan={4} className="p-8 text-center">
                        <Award className="mx-auto mb-3 size-8 text-brand-600" />
                        <strong>
                          {q || page > 1
                            ? "No matching certificates"
                            : creating || filter === "pending"
                              ? "No learners ready for issuance"
                              : "No certificates in this view"}
                        </strong>
                        {!q && page === 1 && (
                          <p className="mt-2 text-xs text-body">
                            Learners appear here after completing the required
                            lessons.{" "}
                            <Link
                              className="text-brand-600 underline"
                              href="/console/classes"
                            >
                              View masterclasses
                            </Link>
                          </p>
                        )}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
            <nav
              aria-label="Certificate pages"
              className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm text-body"
            >
              <span>
                {total.toLocaleString("en-GB")} records · Page {page} of {pages}
              </span>
              <div className="flex gap-2">
                {page > 1 && (
                  <AdminBtn variant="ghost" href={href(filter, 1, creating)}>
                    First
                  </AdminBtn>
                )}
                {page > 1 && (
                  <AdminBtn
                    variant="ghost"
                    href={href(filter, Math.min(pages, page - 1), creating)}
                  >
                    Previous
                  </AdminBtn>
                )}
                {page < pages && (
                  <AdminBtn
                    variant="ghost"
                    href={href(filter, page + 1, creating)}
                  >
                    Next
                  </AdminBtn>
                )}
                {page < pages - 1 && (
                  <AdminBtn
                    variant="ghost"
                    href={href(filter, pages, creating)}
                  >
                    Last
                  </AdminBtn>
                )}
              </div>
            </nav>
          </>
        )}
      </AdminPage>
    </PreviewProvider>
  );
}
