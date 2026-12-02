import type { CaseStep } from "@/lib/case-fields";

/** Eén plek voor alle routes, zodat links nooit uit elkaar lopen. */
export const routes = {
  app: "/",
  settings: "/instellingen",
  newCase: "/cases/nieuw",
  login: "/inloggen",
  signup: "/registreren",
  forgotPassword: "/wachtwoord-vergeten",
  setPassword: "/wachtwoord-instellen",
  authCallback: "/auth/callback",
  authConfirm: "/auth/confirm",
  authError: "/auth/fout",
} as const;

/** Detailpagina van één case. */
export const caseRoute = (id: string) => `/cases/${id}`;

/** Een stap van de case-wizard. */
export const caseStepRoute = (id: string, step: CaseStep) => `/cases/${id}/stap/${step}`;

/** Publieke marketingsite (Next.js, zelfde repo). */
export const marketingUrl = "https://nudgit.nl";

/** Routes die ingelogde gebruikers niet meer hoeven te zien. */
export const guestOnlyRoutes = [routes.login, routes.signup, routes.forgotPassword];

/**
 * Routes die zonder login bereikbaar zijn. Alles daarbuiten is beschermd
 * (veilige standaard: een nieuwe pagina is automatisch afgeschermd).
 */
export function isPublicPath(pathname: string) {
  return (
    guestOnlyRoutes.some((route) => pathname === route) ||
    pathname === routes.authError ||
    pathname.startsWith("/auth/")
  );
}
