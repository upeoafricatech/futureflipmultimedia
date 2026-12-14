import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";

const sections = new Map(
  Object.entries({
    schedule: "Schedule",
    music: "Audiomack",
    library: "Saved items",
    certificates: "Certificates",
    support: "My support",
    payments: "Payments",
    help: "Help",
  }),
);
export default async function Section({
  params,
}: {
  params: Promise<{ section: string }>;
}) {
  const { section } = await params;
  const title = sections.get(section);
  if (!title) notFound();
  await requireUser("/dashboard/" + section);

  return (
    <section className="space-y-4">
      <h1 className="text-3xl font-semibold">{title}</h1>
      {section === "help" ? (
        <a href="/contact" className="underline">
          Contact FutureFlip
        </a>
      ) : (
        <p className="text-body">This part of your account is coming soon</p>
      )}
    </section>
  );
}
