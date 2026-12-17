import "server-only";
import { cache } from "react";
import { createPublicClient } from "@/lib/console-supabase/server";
import { publishedOptions, type Offline } from "./offline";

export const offlineOptions = cache(async (): Promise<Offline> => {
  const { data, error } = await createPublicClient().rpc("offline_options");
  if (error) return {};
  if (data === null) return null;
  return publishedOptions.safeParse(data).data ?? {};
});
