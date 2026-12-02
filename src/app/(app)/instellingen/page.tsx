import type { Metadata } from "next";
import { Suspense } from "react";
import { ProfileForm } from "@/components/app/profile-form";
import { CaseFieldsForm } from "@/components/app/case-fields-form";
import { getMyProfile } from "@/server/data/profiles";

export const metadata: Metadata = { title: "Instellingen – Nudgit" };

export default function SettingsPage() {
  return (
    <>
      <h1 className="font-display text-5xl leading-none tracking-tight">Instellingen</h1>
      <p className="mt-1 mb-8 text-muted-foreground">Beheer je accountgegevens.</p>
      <Suspense fallback={<div className="h-40 max-w-md animate-pulse rounded-md bg-muted" />}>
        <ProfileSection />
      </Suspense>

      <section aria-labelledby="casevelden-titel" className="mt-12 border-t border-border pt-10">
        <h2 id="casevelden-titel" className="font-display text-2xl leading-tight tracking-tight">
          Casevelden
        </h2>
        <p className="mt-1 mb-6 max-w-xl text-sm text-muted-foreground">
          Kies welke onderdelen je gebruikt. Wat uit staat, zie je niet meer bij het maken van een case. Al ingevulde
          tekst blijft bewaard.
        </p>
        <Suspense fallback={<div className="h-96 max-w-xl animate-pulse rounded-md bg-muted" />}>
          <CaseFieldsSection />
        </Suspense>
      </section>
    </>
  );
}

async function ProfileSection() {
  const profile = await getMyProfile();
  return <ProfileForm fullName={profile.fullName ?? ""} email={profile.email} />;
}

async function CaseFieldsSection() {
  const profile = await getMyProfile();
  return <CaseFieldsForm enabled={profile.caseFields} />;
}
