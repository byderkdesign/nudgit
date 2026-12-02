import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { LoginForm } from "@/components/auth/login-form";
import { routes } from "@/lib/routes";

export const metadata: Metadata = { title: "Inloggen – Nudgit" };

export default function LoginPage() {
  return (
    <>
      <h1 className="font-display text-4xl leading-none tracking-tight">Welkom terug</h1>
      <p className="mt-1 mb-6 text-muted-foreground">Je bewijs wacht op je.</p>
      <Suspense>
        <LoginForm />
      </Suspense>
      <p className="mt-6 text-center text-sm text-muted-foreground">
        Nog geen account?{" "}
        <Link href={routes.signup} className="font-medium text-foreground underline underline-offset-4">
          Registreer gratis
        </Link>
      </p>
    </>
  );
}
