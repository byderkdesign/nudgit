import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL } from "./env";

/**
 * Supabase-client voor Server Components, Server Actions en Route Handlers.
 * Maak per request een nieuwe client aan; deel hem nooit tussen requests.
 */
export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options),
          );
        } catch {
          // Aangeroepen vanuit een Server Component: daar kunnen geen cookies
          // gezet worden. De proxy ververst de sessie, dus dit is veilig.
        }
      },
    },
  });
}

/**
 * Haalt de ingelogde gebruiker op, gevalideerd door de Supabase Auth-server.
 * Gebruik dit (niet getSession) voor alle autorisatiebeslissingen.
 */
export async function getUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user;
}
