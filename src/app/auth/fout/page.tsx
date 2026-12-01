import type { Metadata } from "next";
import Link from "next/link";
import { buttonStyles } from "@/components/ui/button";
import { routes } from "@/lib/routes";

export const metadata: Metadata = { title: "Link werkt niet – Nudgit" };

export default function AuthErrorPage() {
  return (
    <main className="flex flex-1 items-center justify-center px-6 py-16">
      <div className="max-w-sm text-center">
        <h1 className="text-2xl font-semibold tracking-tight">Deze link werkt niet meer</h1>
        <p className="mt-2 text-muted-foreground">
          De link is verlopen of al gebruikt. Log in of vraag een nieuwe link aan.
        </p>
        <Link href={routes.login} className={buttonStyles("primary", "mt-6")}>
          Naar inloggen
        </Link>
      </div>
    </main>
  );
}
