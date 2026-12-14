import { headers } from "next/headers";
import { accountOrigin } from "./env";
import { company } from "./content";

// PKCE verifiers and recovery proofs are host-only. Never reflect arbitrary Host values.
export async function memberOrigin() {
  const host = (await headers()).get("host")?.toLowerCase();
  return host === new URL(company.domain).hostname
    ? company.domain
    : accountOrigin();
}
