import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { routes } from "@/lib/routes";

/**
 * Data Access Layer voor authenticatie.
 * Gebruik ALTIJD deze functies voor autorisatie, nooit getSession():
 * getUser() valideert het token bij de Supabase Auth-server.
 * `cache` zorgt dat dit per request maar één keer gebeurt.
 */
export const getCurrentUser = cache(async () => {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user;
});

/** Geeft de ingelogde gebruiker terug, of stuurt door naar inloggen. */
export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) redirect(routes.login);
  return user;
}
