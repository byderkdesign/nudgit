import type { Metadata } from "next";
import Link from "next/link";
import { SignupForm } from "@/components/auth/signup-form";
import { routes } from "@/lib/routes";

export const metadata: Metadata = { title: "Registreren – Nudgit" };

export default function SignupPage() {
  return (
    <>
      <h1 className="font-display text-4xl leading-none tracking-tight">Maak je account aan</h1>
      <p className="mt-1 mb-6 text-muted-foreground">Laat zien wat jouw design oplevert.</p>
      <SignupForm />
      <p className="mt-6 text-center text-sm text-muted-foreground">
        Heb je al een account?{" "}
        <Link href={routes.login} className="font-medium text-foreground underline underline-offset-4">
          Log in
        </Link>
      </p>
    </>
  );
}
