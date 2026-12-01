import type { Metadata } from "next";
import { Suspense } from "react";
import { getMyProfile } from "@/server/data/profiles";

export const metadata: Metadata = { title: "Overzicht – Nudgit" };

export default function DashboardPage() {
  return (
    <>
      <Suspense fallback={<div className="h-9 w-64 animate-pulse rounded-md bg-muted" />}>
        <Greeting />
      </Suspense>
      <p className="mt-1 text-muted-foreground">
        Hier komt straks het overzicht van je cases en resultaten.
      </p>

      <section
        aria-labelledby="leeg-titel"
        className="mt-10 rounded-md border border-dashed border-border px-6 py-16 text-center"
      >
        <h2 id="leeg-titel" className="font-medium">
          Nog geen cases
        </h2>
        <p className="mx-auto mt-1 max-w-sm text-sm text-muted-foreground">
          Voeg je eerste project toe en laat zien wat je design heeft opgeleverd.
        </p>
      </section>
    </>
  );
}

async function Greeting() {
  const profile = await getMyProfile();
  const firstName = profile.fullName?.split(" ")[0];
  return (
    <h1 className="text-3xl font-semibold tracking-tight">
      {firstName ? `Hoi ${firstName}` : "Welkom"}
    </h1>
  );
}
