import type { Metadata } from "next";
import { createCase } from "@/server/actions/cases";
import { BackLink } from "@/components/cases/back-link";
import { CaseForm } from "@/components/cases/case-form";

export const metadata: Metadata = { title: "Nieuwe case – Nudgit" };

export default function NewCasePage() {
  return (
    <>
      <BackLink />
      <h1 className="mt-6 text-3xl font-semibold tracking-tight">Nieuwe case</h1>
      <p className="mt-1 mb-8 max-w-lg text-muted-foreground">
        Begin met de basis. Daarna leg je vast wat je ontwerp heeft opgeleverd.
      </p>
      <CaseForm action={createCase} mode="create" />
    </>
  );
}
