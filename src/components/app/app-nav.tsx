"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";
import { routes } from "@/lib/routes";

const items = [
  // Cases vallen onder het overzicht.
  { href: routes.app, label: "Overzicht", match: (p: string) => p === "/" || p.startsWith("/cases") },
  { href: routes.settings, label: "Instellingen", match: (p: string) => p.startsWith(routes.settings) },
];

/** Menu met actieve staat. Leest de URL, dus altijd binnen <Suspense fallback={<AppNavLinks />}>. */
export function AppNav() {
  return <AppNavLinks pathname={usePathname()} />;
}

/** Zelfde menu zonder URL; ook de fallback tijdens het laden van dynamische routes. */
export function AppNavLinks({ pathname = null }: { pathname?: string | null }) {
  return (
    <nav aria-label="Hoofdmenu" className="flex gap-1">
      {items.map((item) => {
        const active = pathname !== null && item.match(pathname);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "rounded-md px-2.5 py-2 text-sm font-medium transition sm:px-3",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              active ? "bg-muted text-foreground" : "text-muted-foreground hover:text-foreground",
            )}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
