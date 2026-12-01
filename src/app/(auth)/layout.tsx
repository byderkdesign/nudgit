import { Logo } from "@/components/logo";
import { marketingUrl } from "@/lib/routes";

export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <main className="flex flex-1 flex-col items-center justify-center px-6 py-16">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <Logo />
        </div>
        {children}
        <p className="mt-10 text-center text-sm">
          <a
            href={marketingUrl}
            className="text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
          >
            ← Terug naar nudgit.nl
          </a>
        </p>
      </div>
    </main>
  );
}
