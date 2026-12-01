import "server-only";
import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import { requireUser } from "@/server/auth";

export type Profile = {
  id: string;
  fullName: string | null;
  email: string;
};

/**
 * Haalt het profiel van de ingelogde gebruiker op.
 * Geeft alleen de velden terug die de UI nodig heeft (DTO), nooit de ruwe rij.
 */
export const getMyProfile = cache(async (): Promise<Profile> => {
  const user = await requireUser();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("profiles")
    .select("id, full_name")
    .eq("id", user.id)
    .maybeSingle();

  if (error) throw new Error("Profiel kon niet geladen worden.");

  return {
    id: user.id,
    fullName: data?.full_name ?? null,
    email: user.email ?? "",
  };
});
