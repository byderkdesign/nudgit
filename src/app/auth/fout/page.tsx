import type { Metadata } from "next";
import Link from "next/link";
import { buttonStyles } from "@/components/ui/button";
import { routes } from "@/lib/routes";

export const metadata: Metadata = { title: "Link werkt niet – Nudgit" };

export default function AuthErrorPage() {
  return (
    <main className="flex flex-1 items-center justify-center px-6 py-16">
      <div className="max-w-sm text-center">
        <h1 className="font-display text-4xl leading-none tracking-tight">Deze link werkt niet (meer)</h1>
        <p className="mt-2 text-muted-foreground">
          Mogelijk is je account al bevestigd. Probeer gewoon in te loggen. Lukt dat niet,
          registreer dan opnieuw voor een nieuwe link.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Link href={routes.login} className={buttonStyles("primary")}>
            Inloggen
          </Link>
          <Link href={routes.signup} className={buttonStyles("secondary")}>
            Opnieuw registreren
          </Link>
        </div>
      </div>
    </main>
  );
}
