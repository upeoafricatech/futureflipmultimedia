import { z } from "zod";
import { access, awardSchema } from "@/components/opportunities/data";

export const status = z.enum(["all", "pending", "issued", "revoked"]);
const count = z.number().int().nonnegative();
const register = z.object({
  counts: z.object({
    all: count,
    pending: count,
    issued: count,
    revoked: count,
  }),
  rows: z
    .array(
      awardSchema.extend({
        email: z.string(),
        status: status.exclude(["all"]),
      }),
    )
    .max(25),
});
export async function readRegister(args: {
  p_query?: string;
  p_status?: string;
  p_page?: number;
  p_id?: string;
}) {
  const db = await access(true, "certificates");
  const { data } = await db.rpc("certificate_register", args);
  return register.safeParse(data).data;
}
