# Nudgit

Bewijs dat je design verkoopt. Het resultatenportfolio voor webdesigners.

- **App:** https://app.nudgit.nl (deze repo, Vercel)
- **Website:** https://nudgit.nl (Next.js, in deze repo; zie `instructions.md`)

## Stack
- **Next.js 16** (App Router, Cache Components, TypeScript, Tailwind CSS v4), gehost op **Vercel** (functies in `fra1`)
- **Supabase** (Postgres + Auth) via `@supabase/ssr`
- **zod** voor validatie van alle invoer

## Lokaal starten
```bash
npm install
cp .env.example .env.local   # of: npx vercel env pull .env.local
npm run dev
```

| Script | Wat het doet |
| --- | --- |
| `npm run dev` | Lokale server |
| `npm run check` | Lint + typecheck (draait ook in CI bij elke push/PR) |
| `npm run db:types` | Database-types opnieuw genereren na een migratie |

## Mappenstructuur
```
src/
  app/
    (auth)/             Inloggen en registreren (publiek)
    (app)/              Alles achter de login: / = overzicht, /instellingen, ...
    auth/callback/      Verwerkt links uit e-mails
  components/
    ui/                 Basiscomponenten (Button, Field, Alert); alleen design tokens
    auth/, app/         Feature-componenten
  lib/                  Gedeelde helpers zonder server-geheimen (routes, validatie, supabase-clients)
  server/               Alleen server-code
    auth.ts             getCurrentUser / requireUser (Data Access Layer)
    data/               Lezen uit de database, geeft nette DTO's terug
    actions/            Server Actions (schrijven), altijd met zod-validatie
  types/database.ts     Gegenereerde Supabase-types
supabase/migrations/    Alle databasewijzigingen, op volgorde
```

## Zo bouw je een nieuwe feature
1. **Migratie** in `supabase/migrations/` (tabel + policies). Draai hem in Supabase en daarna `npm run db:types`.
2. **Data** lezen in `src/server/data/<feature>.ts` (begin met `requireUser()`).
3. **Schrijven** via een Server Action in `src/server/actions/<feature>.ts` met een zod-schema in `src/lib/validation/`.
4. **UI** in `src/app/(app)/<route>/` + `src/components/<feature>/`. Lees runtime data altijd binnen `<Suspense>` zodat de pagina direct laadt.
5. Route toevoegen aan `src/lib/routes.ts`.

## Beveiligingsregels (niet onderhandelbaar)
1. **RLS staat altijd aan.** Een event trigger zet RLS automatisch aan op elke nieuwe tabel in `public`. Zonder policy kan niemand iets lezen of schrijven: voeg per tabel bewust policies toe.
2. **Policies gebruiken `(select auth.uid())`**, per actie (select/insert/update/delete) en voor de rol `authenticated`. Geef minimale `grant`s (zie `profiles`).
3. **Geen service-role/secret key in app-code** of in `NEXT_PUBLIC_*`-variabelen. Alleen de publishable key gaat naar de browser.
4. **Elke route is standaard beschermd.** Alleen paden in `isPublicPath` (`src/lib/routes.ts`) zijn zonder login bereikbaar.
5. **Autorisatie op de server altijd via `requireUser()` / `getCurrentUser()`**, nooit via `getSession()`. De proxy doet alleen een snelle voorcontrole.
6. **Alle invoer valideren met zod** in Server Actions. Redirects alleen naar interne paden (`safeRedirectPath`).
7. Interne functies in het schema `private` (niet bereikbaar via de API), met `security definer` + `set search_path = ''`.
