import { Suspense } from "react";
import { Logo } from "@/components/logo";
import { AppNav, AppNavLinks } from "@/components/app/app-nav";
import { UserMenu } from "@/components/app/user-menu";
import { routes } from "@/lib/routes";

export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="flex min-h-full flex-1 flex-col">
      <a
        href="#inhoud"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-background focus:px-4 focus:py-2 focus:ring-2 focus:ring-ring"
      >
        Naar inhoud
      </a>
      <header className="border-b border-border">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-4 px-6">
          <div className="flex items-center gap-6">
            <Logo href={routes.app} />
            <Suspense fallback={<AppNavLinks />}>
              <AppNav />
            </Suspense>
          </div>
          <Suspense fallback={<div className="h-9 w-24 animate-pulse rounded-md bg-muted" />}>
            <UserMenu />
          </Suspense>
        </div>
      </header>
      <main id="inhoud" className="mx-auto w-full max-w-5xl flex-1 px-6 py-10">
        {children}
      </main>
    </div>
  );
}
