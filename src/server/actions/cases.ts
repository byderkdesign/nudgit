"use server";

import { redirect } from "next/navigation";
import { refresh } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { caseRoute, routes } from "@/lib/routes";
import { type FormState, toFieldErrors } from "@/lib/form-state";
import { caseIdSchema, caseSchema, resultSchema } from "@/lib/validation/cases";
import { requireUser } from "@/server/auth";

type CaseField = "title" | "clientName" | "websiteUrl";
type ResultField = "label" | "unit" | "beforeValue" | "afterValue" | "higherIsBetter" | "period";

/** Postgres-code voor "rij geweigerd door RLS". */
const RLS_VIOLATION = "42501";

function readCaseForm(formData: FormData) {
  return {
    title: String(formData.get("title") ?? ""),
    clientName: String(formData.get("clientName") ?? ""),
    websiteUrl: String(formData.get("websiteUrl") ?? ""),
  };
}

export async function createCase(
  _prev: FormState<CaseField>,
  formData: FormData,
): Promise<FormState<CaseField>> {
  await requireUser();
  const raw = readCaseForm(formData);
  const parsed = caseSchema.safeParse(raw);
  if (!parsed.success) {
    return { status: "error", fieldErrors: toFieldErrors<CaseField>(parsed.error.issues), values: raw };
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("cases")
    .insert({
      title: parsed.data.title,
      client_name: parsed.data.clientName,
      website_url: parsed.data.websiteUrl,
    })
    .select("id")
    .single();

  if (error || !data) {
    const message =
      error?.code === RLS_VIOLATION
        ? "Je hebt het maximale aantal cases bereikt. Neem contact met ons op als je meer nodig hebt."
        : "Aanmaken lukte niet. Probeer het opnieuw.";
    return { status: "error", message, values: raw };
  }

  redirect(caseRoute(data.id));
}

export async function updateCase(
  caseId: string,
  _prev: FormState<CaseField>,
  formData: FormData,
): Promise<FormState<CaseField>> {
  const user = await requireUser();
  const raw = readCaseForm(formData);
  const id = caseIdSchema.safeParse(caseId);
  const parsed = caseSchema.safeParse(raw);
  if (!id.success) return { status: "error", message: "Deze case bestaat niet meer.", values: raw };
  if (!parsed.success) {
    return { status: "error", fieldErrors: toFieldErrors<CaseField>(parsed.error.issues), values: raw };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("cases")
    .update({
      title: parsed.data.title,
      client_name: parsed.data.clientName,
      website_url: parsed.data.websiteUrl,
    })
    .eq("id", id.data)
    .eq("user_id", user.id);

  if (error) return { status: "error", message: "Opslaan lukte niet. Probeer het opnieuw.", values: raw };

  refresh();
  return {
    status: "success",
    message: "Wijzigingen opgeslagen.",
    values: {
      title: parsed.data.title,
      clientName: parsed.data.clientName ?? "",
      websiteUrl: parsed.data.websiteUrl ?? "",
    },
  };
}

export async function deleteCase(formData: FormData) {
  const user = await requireUser();
  const id = caseIdSchema.safeParse(formData.get("caseId"));
  if (id.success) {
    const supabase = await createClient();
    const { error } = await supabase.from("cases").delete().eq("id", id.data).eq("user_id", user.id);
    if (error) throw new Error("Verwijderen lukte niet.");
  }
  redirect(routes.app);
}

export async function addResult(
  caseId: string,
  _prev: FormState<ResultField>,
  formData: FormData,
): Promise<FormState<ResultField>> {
  await requireUser();
  const raw = {
    label: String(formData.get("label") ?? ""),
    unit: String(formData.get("unit") ?? ""),
    beforeValue: String(formData.get("beforeValue") ?? ""),
    afterValue: String(formData.get("afterValue") ?? ""),
    higherIsBetter: String(formData.get("higherIsBetter") ?? "true"),
    period: String(formData.get("period") ?? ""),
  };
  const id = caseIdSchema.safeParse(caseId);
  const parsed = resultSchema.safeParse(raw);
  if (!id.success) return { status: "error", message: "Deze case bestaat niet meer.", values: raw };
  if (!parsed.success) {
    return { status: "error", fieldErrors: toFieldErrors<ResultField>(parsed.error.issues), values: raw };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("case_results").insert({
    case_id: id.data,
    label: parsed.data.label,
    unit: parsed.data.unit,
    before_value: parsed.data.beforeValue,
    after_value: parsed.data.afterValue,
    higher_is_better: parsed.data.higherIsBetter,
    period: parsed.data.period,
  });

  if (error) {
    const message =
      error.code === RLS_VIOLATION
        ? "Je kunt maximaal 12 resultaten per case toevoegen. Kies je sterkste."
        : "Toevoegen lukte niet. Probeer het opnieuw.";
    return { status: "error", message, values: raw };
  }

  refresh();
  // Geen values terug: het formulier wordt leeg voor het volgende resultaat.
  return { status: "success", message: `“${parsed.data.label}” toegevoegd.` };
}

export async function deleteResult(formData: FormData) {
  const user = await requireUser();
  const id = caseIdSchema.safeParse(formData.get("resultId"));
  if (!id.success) return;
  const supabase = await createClient();
  const { error } = await supabase.from("case_results").delete().eq("id", id.data).eq("user_id", user.id);
  if (error) throw new Error("Verwijderen lukte niet.");
  refresh();
}
