"use client";

import { Button } from "@/components/ui/button";

export default function AppError({ reset }: { error: Error; reset: () => void }) {
  return (
    <div role="alert" className="py-16 text-center">
      <h1 className="font-display text-4xl leading-none tracking-tight">Er ging iets mis</h1>
      <p className="mt-2 text-muted-foreground">Probeer het opnieuw. Blijft het misgaan, laat het ons weten.</p>
      <Button onClick={reset} variant="secondary" className="mt-6">
        Opnieuw proberen
      </Button>
    </div>
  );
}
