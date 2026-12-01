# Nudgit

Bewijs dat je design verkoopt. Het resultatenportfolio voor webdesigners.

## Stack
- **Next.js 16** (App Router, TypeScript, Tailwind CSS v4) — gehost op **Vercel**
- **Supabase** (Postgres + Auth) via `@supabase/ssr`

## Lokaal starten
```bash
npm install
cp .env.example .env.local   # of: npx vercel env pull .env.local
npm run dev
```

## Beveiligingsregels (niet onderhandelbaar)
1. **RLS staat altijd aan.** Een event trigger in de database zet RLS automatisch aan op elke nieuwe tabel in `public`. Zonder policy kan dus niemand iets lezen of schrijven: voeg per tabel bewust policies toe.
2. **Policies gebruiken `(select auth.uid())`** en zijn per actie (select/insert/update/delete) en per rol (`authenticated`) gedefinieerd.
3. **Geen service-role/secret key in app-code** of in `NEXT_PUBLIC_*`-variabelen. Alleen de publishable key gaat naar de browser.
4. **Autorisatie op de server altijd via `getUser()`** (`src/lib/supabase/server.ts`), nooit via `getSession()`.
5. **Schemawijzigingen alleen via migraties** in `supabase/migrations/`. Draai daarna de Supabase security advisor.
6. Interne functies in het schema `private` (niet bereikbaar via de API), met `security definer` + `set search_path = ''`.
