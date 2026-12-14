import "server-only";
import { cookies } from "next/headers";
import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { latestDemo } from "@/lib/demo-ticket";
import { memberTickets } from "@/lib/member-tickets";

const name = (owner: string) => "ff-demo-trash-" + owner;
export async function demoTrash(owner: string) {
  const value = (await cookies()).get(name(owner))?.value;
  return new Set(
    value?.split(".").filter((id) => z.uuid().safeParse(id).success),
  );
}

export async function manageDemo(form: FormData) {
  "use server";
  const { sub } = await requireUser("/dashboard/tickets");
  const { id, action } = z
    .object({ id: z.uuid(), action: z.enum(["trash", "restore"]) })
    .parse(Object.fromEntries(form));
  const [sample, passes, hidden] = await Promise.all([
    latestDemo(sub),
    memberTickets(sub),
    demoTrash(sub),
  ]);
  const allowed = new Set(
    passes.filter((p) => p.demo && p.state === "issued").map((p) => p.id),
  );
  if (sample) allowed.add(sample.id);
  if (!allowed.has(id)) return;
  if (action === "trash") hidden.add(id);
  else hidden.delete(id);
  const value = [...hidden]
    .filter((key) => allowed.has(key))
    .slice(-80)
    .join(".");
  (await cookies()).set(name(sub), value, {
    path: "/dashboard/tickets",
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: value ? 31536000 : 0,
  });
}
