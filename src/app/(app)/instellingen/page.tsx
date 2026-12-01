import type { Metadata } from "next";
import { Suspense } from "react";
import { ProfileForm } from "@/components/app/profile-form";
import { getMyProfile } from "@/server/data/profiles";

export const metadata: Metadata = { title: "Instellingen – Nudgit" };

export default function SettingsPage() {
  return (
    <>
      <h1 className="text-3xl font-semibold tracking-tight">Instellingen</h1>
      <p className="mt-1 mb-8 text-muted-foreground">Beheer je accountgegevens.</p>
      <Suspense fallback={<div className="h-40 max-w-md animate-pulse rounded-md bg-muted" />}>
        <ProfileSection />
      </Suspense>
    </>
  );
}

async function ProfileSection() {
  const profile = await getMyProfile();
  return <ProfileForm fullName={profile.fullName ?? ""} email={profile.email} />;
}
