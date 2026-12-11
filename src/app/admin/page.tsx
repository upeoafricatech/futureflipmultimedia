import type { Metadata } from "next";
import { EmptyPanel } from "@/components/admin/empty-panel";
import { hasAnyRole, requireAnyRole } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Admin",
};

const editorialPanels = [
  {
    title: "Registrations",
    description: "Class registrations will show here once enrollment is open.",
  },
  {
    title: "Pending payments",
    description: "Payments waiting for a receipt check will show here.",
  },
  {
    title: "Votes today",
    description: "Voting activity will show here when a round is open.",
  },
  {
    title: "Enquiries",
    description: "Contact form messages will show here.",
  },
  {
    title: "Next session",
    description: "The next live class will show here when a session is scheduled.",
  },
] as const;

export default async function AdminHomePage() {
  const roles = await requireAnyRole(
    ["admin", "editor", "instructor"],
    "/admin",
  );
  const editorial = hasAnyRole(roles, ["admin", "editor"]);

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <h1 className="font-display text-4xl text-night">
          {editorial ? "Admin console" : "Class tools"}
        </h1>
        <p className="text-base text-night/70">
          {editorial
            ? "Registrations, payments, votes and enquiries will show here as those tools ship."
            : "Assigned classes and live moderation will show here."}
        </p>
      </header>

      {editorial ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {editorialPanels.map((panel) => (
            <EmptyPanel
              key={panel.title}
              title={panel.title}
              description={panel.description}
            />
          ))}
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          <EmptyPanel
            title="Assigned classes"
            description="Classes assigned to you will show here."
          />
          <EmptyPanel
            title="Live moderation"
            description="Chat moderation opens from a class when a session is on air."
          />
        </div>
      )}

      <p className="text-base text-night/70">
        Signed in with {roles.join(", ")}.
      </p>
    </div>
  );
}
