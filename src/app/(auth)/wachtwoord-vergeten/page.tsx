import type { Metadata } from "next";
import Link from "next/link";
import { ForgotPasswordForm } from "@/components/auth/forgot-password-form";
import { routes } from "@/lib/routes";

export const metadata: Metadata = { title: "Wachtwoord vergeten – Nudgit" };

export default function ForgotPasswordPage() {
  return (
    <>
      <h1 className="font-display text-4xl leading-none tracking-tight">Wachtwoord vergeten</h1>
      <p className="mt-1 mb-6 text-muted-foreground">
        Vul je e-mailadres in. Je krijgt een link om een nieuw wachtwoord in te stellen.
      </p>
      <ForgotPasswordForm />
      <p className="mt-6 text-center text-sm text-muted-foreground">
        Weet je het weer?{" "}
        <Link href={routes.login} className="font-medium text-foreground underline underline-offset-4">
          Log in
        </Link>
      </p>
    </>
  );
}
