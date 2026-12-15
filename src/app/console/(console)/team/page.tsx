import { Reviewer } from "../payments/reviewer";
import Link from "next/link";
import { createClient } from "@/lib/console-supabase/server";
import { AdminPage, AdminTable, Pill } from "@/components/admin/ui";
import { RoleSelect } from "@/components/admin/RoleSelect";
import { formatDay } from "@/components/admin/studio/format";
import { getStaff } from "@/lib/cms";
import { STAFF_DOMAINS } from "@/lib/staff-email";

export default async function TeamPage() {
  const me = await getStaff();
  const supabase = await createClient();
  const { data } = await supabase
    .from("console_profiles")
    .select("*")
    .order("created_at");
  const members = data ?? [];
  const isOwner = me?.role === "owner";
  const reviewers = isOwner
    ? (await supabase.rpc("payment_reviewers")).data
    : null;
  const owners = members.filter((m) => m.role === "owner").length;

  return (
    <AdminPage title="Team">
      <p className="mb-4 text-sm text-body">
        Staff with verified addresses at{" "}
        {new Intl.ListFormat("en-GB", { type: "disjunction" }).format(STAFF_DOMAINS)}{" "}
        can register at{" "}
        <Link
          href="/console/login"
          className="font-medium text-brand-600 hover:underline"
        >
          /console/login
        </Link>
        . An owner must assign a role before they can enter the console.
      </p>
      <AdminTable
        headers={[
          "Name",
          "Email",
          "Role",
          "Joined",
          ...(isOwner ? ["Payments"] : []),
        ]}
        empty="No staff yet."
        rows={members.map((row) => [
          <span key="name" className="font-medium text-ink-900">
            {row.full_name || "-"}
            {row.id === me?.id ? (
              <span className="ml-2 text-xs font-normal text-muted">You</span>
            ) : null}
          </span>,
          <span key="email" className="text-body">
            {row.email}
          </span>,
          isOwner ? (
            <RoleSelect
              key={`${row.id}-${row.role}`}
              id={row.id}
              value={row.role}
              lastOwner={row.role === "owner" && owners <= 1}
              self={row.id === me?.id}
            />
          ) : (
            <Pill key="role" tone={row.role === "owner" ? "brand" : "neutral"}>
              {row.role}
            </Pill>
          ),
          <span key="joined" className="whitespace-nowrap text-body">
            {formatDay(row.created_at)}
          </span>,
          ...(isOwner
            ? [
                row.role === "editor" ? (
                  reviewers ? (
                    <Reviewer
                      key="review"
                      id={row.id}
                      email={row.email}
                      enabled={reviewers.includes(row.id)}
                    />
                  ) : (
                    "Unavailable"
                  )
                ) : row.role === "owner" ? (
                  "Owner"
                ) : (
                  "No access"
                ),
              ]
            : []),
        ])}
      />
    </AdminPage>
  );
}
