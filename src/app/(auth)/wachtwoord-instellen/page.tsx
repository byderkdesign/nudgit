import type { Metadata } from "next";
import { SetPasswordForm } from "@/components/auth/set-password-form";

export const metadata: Metadata = { title: "Nieuw wachtwoord – Nudgit" };

/** Bereikbaar na de link uit de resetmail (dan ben je al ingelogd). */
export default function SetPasswordPage() {
  return (
    <>
      <h1 className="font-display text-4xl leading-none tracking-tight">Kies een nieuw wachtwoord</h1>
      <p className="mt-1 mb-6 text-muted-foreground">Daarna ga je direct door naar je overzicht.</p>
      <SetPasswordForm />
    </>
  );
}
