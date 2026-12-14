import "server-only";
import { z } from "zod";
import { formsService } from "./verified-forms";
import { ejectLearner } from "./daily";

// Access changes are already committed. Provider failure must never roll
// back a refund or suspension. The dashboard also refreshes access in-call.
export async function revokeLiveAccess(scope: {
  member?: string;
  enrollment?: string;
  course?: string;
}) {
  if (!process.env.DAILY_API_KEY) return;
  try {
    const service = formsService();
    if (!service) throw Error();
    const { data, error } = await service.rpc("revoked_live_seats", {
      p_member: scope.member ?? null,
      p_enrollment: scope.enrollment ?? null,
      p_class: scope.course ?? null,
    });
    if (error) throw error;
    const seats = z
      .array(z.object({ session_id: z.uuid(), participant: z.uuid() }))
      .parse(data);
    await Promise.all(
      seats.map((r) => ejectLearner(r.session_id, r.participant)),
    );
  } catch {
    console.warn(
      "Unable to confirm Daily participant removal. Check active rooms.",
    );
  }
}
