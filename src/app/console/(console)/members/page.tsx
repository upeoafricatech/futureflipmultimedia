import { notFound } from "next/navigation";
import {
  AdminBtn,
  AdminPage,
  AdminTable,
  inputClass,
  Pill,
} from "@/components/admin/ui";
import { formatDay } from "@/components/admin/studio/format";
import { getStaff } from "@/lib/cms";
import { createClient } from "@/lib/console-supabase/server";
import { MemberControls } from "./member-controls";

const pageSize = 25;

export default async function MembersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string | string[]; page?: string | string[] }>;
}) {
  if ((await getStaff())?.role !== "owner") notFound();
  const params = await searchParams;
  const query =
    typeof params.q === "string" ? params.q.trim().slice(0, 120) : "";
  const rawPage = Number(params.page);
  const page =
    Number.isSafeInteger(rawPage) && rawPage > 0 && rawPage <= 100000
      ? rawPage
      : 1;
  const db = await createClient();
  const { data, error } = await db.rpc("console_members", {
    p_query: query,
    p_offset: (page - 1) * pageSize,
  });
  const rows = data?.slice(0, pageSize) ?? [];
  const pageHref = (next: number) =>
    `/console/members?${new URLSearchParams({ q: query, page: String(next) })}`;

  return (
    <AdminPage
      title="Members"
      hint="Manage access to the member dashboard. Staff access is managed in Team."
    >
      <form
        className="mb-4 flex max-w-xl items-end gap-2"
        action="/console/members"
      >
        <label className="flex-1 text-sm font-medium text-ink-900">
          Search members
          <input
            type="search"
            name="q"
            maxLength={120}
            defaultValue={query}
            className={`${inputClass} mt-1`}
            placeholder="Name or email"
          />
        </label>
        <AdminBtn type="submit" variant="ghost">
          Search
        </AdminBtn>
      </form>
      {error ? (
        <p role="alert">Could not load members. Refresh to try again.</p>
      ) : (
        <AdminTable
          headers={["Member", "Role", "Status", "Joined", "Actions"]}
          empty={query ? "No members match this search." : "No members found."}
          rows={rows.map((member) => [
            <div key={member.id} className="min-w-40 break-words">
              {member.full_name ? (
                <p className="font-medium">{member.full_name}</p>
              ) : null}
              <p className="text-body">{member.email}</p>
            </div>,
            member.has_member_role ? "Member" : "No access",
            <Pill
              key="status"
              tone={
                member.suspended
                  ? "warning"
                  : member.verified
                    ? "success"
                    : "neutral"
              }
            >
              {member.suspended
                ? "Suspended"
                : member.verified
                  ? "Verified"
                  : "Unverified"}
            </Pill>,
            formatDay(member.joined_at),
            <MemberControls
              key={member.id}
              id={member.id}
              email={member.email}
              hasRole={member.has_member_role}
              suspended={member.suspended}
            />,
          ])}
        />
      )}
      <nav
        aria-label="Member pages"
        className="mt-4 flex items-center justify-between gap-3"
      >
        <span className="text-sm text-body">Page {page}</span>
        <div className="flex gap-2">
          {page > 1 ? (
            <AdminBtn href={pageHref(page - 1)} variant="ghost">
              Previous
            </AdminBtn>
          ) : null}
          {data && data.length > pageSize && page < 100000 ? (
            <AdminBtn href={pageHref(page + 1)} variant="ghost">
              Next
            </AdminBtn>
          ) : null}
        </div>
      </nav>
    </AdminPage>
  );
}
