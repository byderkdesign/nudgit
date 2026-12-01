/** Eén plek voor alle routes, zodat links nooit uit elkaar lopen. */
export const routes = {
  home: "/",
  login: "/inloggen",
  signup: "/registreren",
  app: "/app",
  settings: "/app/instellingen",
  authCallback: "/auth/callback",
  authConfirm: "/auth/confirm",
  authError: "/auth/fout",
} as const;

/** Routes die alleen voor ingelogde gebruikers zijn. */
export const protectedPrefixes = [routes.app];

/** Routes die ingelogde gebruikers niet meer hoeven te zien. */
export const guestOnlyRoutes = [routes.login, routes.signup];
