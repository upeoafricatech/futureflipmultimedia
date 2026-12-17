import { z } from "zod";
import { historyFor, type Buyer } from "@/lib/ticket-gateway";
import { HostedStatus } from "./HostedStatus";
export async function HostedPanel({
  buyer,
  checkout,
}: {
  buyer: Buyer;
  checkout?: string;
}) {
  const id = z.uuid().safeParse(checkout).data;
  const rows = await historyFor(buyer, id).catch(() => null);
  if (!rows || (id && !rows.length))
    return id ? (
      <p role="alert">Checkout unavailable. Check the account used to pay.</p>
    ) : null;
  return rows.map(
    ({
      id,
      kind,
      title,
      state,
      session_id,
      minor,
      guest,
      mode,
      destination,
      provider,
      source_id,
    }) => (
      <HostedStatus
        bound={!!session_id}
        key={id + state}
        row={{
          id,
          kind,
          title,
          state,
          minor,
          guest,
          mode,
          destination,
          provider,
          source_id,
        }}
      />
    ),
  );
}
