import Link from "next/link";
import { buttonStyles } from "@/components/ui/button";
import { routes } from "@/lib/routes";

export default function NotFound() {
  return (
    <main className="flex flex-1 items-center justify-center px-6 py-16">
      <div className="max-w-sm text-center">
        <p className="text-sm font-medium text-muted-foreground">404</p>
        <h1 className="mt-2 font-display text-4xl leading-none tracking-tight">Deze pagina bestaat niet</h1>
        <Link href={routes.app} className={buttonStyles("primary", "mt-6")}>
          Naar je overzicht
        </Link>
      </div>
    </main>
  );
}
