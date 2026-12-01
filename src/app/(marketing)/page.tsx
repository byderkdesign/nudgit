import Link from "next/link";
import { buttonStyles } from "@/components/ui/button";
import { Logo } from "@/components/logo";
import { routes } from "@/lib/routes";

export default function Home() {
  return (
    <div className="flex flex-1 flex-col">
      <header className="mx-auto flex h-16 w-full max-w-5xl items-center justify-between px-6">
        <Logo />
        <Link href={routes.login} className={buttonStyles("ghost", "h-9")}>
          Inloggen
        </Link>
      </header>
      <main className="flex flex-1 items-center justify-center px-6 py-24">
        <div className="max-w-xl text-center">
          <h1 className="text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
            Bewijs dat je design verkoopt.
          </h1>
          <p className="mt-4 text-lg text-muted-foreground text-pretty">
            Nudgit is het resultatenportfolio voor webdesigners. Laat niet alleen zien hoe het
            eruitziet, maar wat het oplevert.
          </p>
          <Link href={routes.signup} className={buttonStyles("primary", "mt-8 px-6")}>
            Gratis beginnen
          </Link>
        </div>
      </main>
    </div>
  );
}
