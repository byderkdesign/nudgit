"use server";

import { redirect } from "next/navigation";
import { refresh } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { z } from "zod";
import { caseRoute, caseStepRoute, routes } from "@/lib/routes";
import { activeSteps, caseFieldKeys, type CaseStep } from "@/lib/case-fields";
import { type FormState, toFieldErrors } from "@/lib/form-state";
import {
  caseBasisSchema,
  caseFieldSettingsSchema,
  caseIdSchema,
  caseImageSchema,
  caseStorySchema,
  resultSchema,
} from "@/lib/validation/cases";
import { getMyProfile } from "@/server/data/profiles";
import { CASE_IMAGES_BUCKET, isValidCaseImagePath } from "@/lib/case-images";
import { requireUser } from "@/server/auth";

type BasisField = "title" | "clientName" | "websiteUrl" | "sector" | "projectType";
type StoryField = "duration" | "problem" | "approach" | "role";
type ResultField = "label" | "unit" | "beforeValue" | "afterValue" | "higherIsBetter" | "period";

/** Postgres-code voor "rij geweigerd door RLS". */
const RLS_VIOLATION = "42501";

/** Alleen velden die in het formulier stonden; uitgezette velden blijven ongemoeid. */
function readPresent<K extends string>(formData: FormData, keys: readonly K[]) {
  const values: Partial<Record<K, string>> = {};
  for (const key of keys) {
    if (formData.has(key)) values[key] = String(formData.get(key) ?? "");
  }
  return values;
}

const basisKeys = ["title", "clientName", "websiteUrl", "sector", "projectType"] as const;
const storyKeys = ["duration", "problem", "approach", "role"] as const;

function basisColumns(data: z.output<typeof caseBasisSchema>) {
  return {
    title: data.title,
    client_name: data.clientName,
    website_url: data.websiteUrl,
    ...(data.sector !== undefined && { sector: data.sector }),
    ...(data.projectType !== undefined && { project_type: data.projectType }),
  };
}

/** Na opslaan: volgende stap, of terug naar de case bij "Opslaan en sluiten" of de laatste stap. */
async function nextLocation(caseId: string, current: CaseStep, intent: FormDataEntryValue | null) {
  if (intent === "close") return caseRoute(caseId);
  const { caseFields } = await getMyProfile();
  const steps = activeSteps(caseFields);
  const next = steps[steps.indexOf(current) + 1];
  return next ? caseStepRoute(caseId, next) : caseRoute(caseId);
}

export async function createCase(
  _prev: FormState<BasisField>,
  formData: FormData,
): Promise<FormState<BasisField>> {
  await requireUser();
  const raw = readPresent(formData, basisKeys);
  const parsed = caseBasisSchema.safeParse({ title: "", clientName: "", websiteUrl: "", ...raw });
  if (!parsed.success) {
    return { status: "error", fieldErrors: toFieldErrors<BasisField>(parsed.error.issues), values: raw };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.from("cases").insert(basisColumns(parsed.data)).select("id").single();

  if (error || !data) {
    const message =
      error?.code === RLS_VIOLATION
        ? "Je hebt het maximale aantal cases bereikt. Neem contact met ons op als je meer nodig hebt."
        : "Aanmaken lukte niet. Probeer het opnieuw.";
    return { status: "error", message, values: raw };
  }

  redirect(await nextLocation(data.id, "basis", formData.get("intent")));
}

export async function saveCaseBasis(
  caseId: string,
  _prev: FormState<BasisField>,
  formData: FormData,
): Promise<FormState<BasisField>> {
  const user = await requireUser();
  const raw = readPresent(formData, basisKeys);
  const id = caseIdSchema.safeParse(caseId);
  if (!id.success) return { status: "error", message: "Deze case bestaat niet meer.", values: raw };
  const parsed = caseBasisSchema.safeParse({ title: "", clientName: "", websiteUrl: "", ...raw });
  if (!parsed.success) {
    return { status: "error", fieldErrors: toFieldErrors<BasisField>(parsed.error.issues), values: raw };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("cases")
    .update(basisColumns(parsed.data))
    .eq("id", id.data)
    .eq("user_id", user.id);
  if (error) return { status: "error", message: "Opslaan lukte niet. Probeer het opnieuw.", values: raw };

  redirect(await nextLocation(id.data, "basis", formData.get("intent")));
}

export async function saveCaseStory(
  caseId: string,
  _prev: FormState<StoryField>,
  formData: FormData,
): Promise<FormState<StoryField>> {
  const user = await requireUser();
  const raw = readPresent(formData, storyKeys);
  const id = caseIdSchema.safeParse(caseId);
  if (!id.success) return { status: "error", message: "Deze case bestaat niet meer.", values: raw };
  const parsed = caseStorySchema.safeParse(raw);
  if (!parsed.success) {
    return { status: "error", fieldErrors: toFieldErrors<StoryField>(parsed.error.issues), values: raw };
  }

  const { duration, problem, approach, role } = parsed.data;
  const update = {
    ...(duration !== undefined && { duration }),
    ...(problem !== undefined && { problem }),
    ...(approach !== undefined && { approach }),
    ...(role !== undefined && { role }),
  };
  if (Object.keys(update).length > 0) {
    const supabase = await createClient();
    const { error } = await supabase.from("cases").update(update).eq("id", id.data).eq("user_id", user.id);
    if (error) return { status: "error", message: "Opslaan lukte niet. Probeer het opnieuw.", values: raw };
  }

  redirect(await nextLocation(id.data, "verhaal", formData.get("intent")));
}

export async function deleteCase(formData: FormData) {
  const user = await requireUser();
  const id = caseIdSchema.safeParse(formData.get("caseId"));
  if (id.success) {
    const supabase = await createClient();
    // Eerst de bestanden, anders blijven ze als wees achter in Storage.
    const { data: images } = await supabase
      .from("case_images")
      .select("path")
      .eq("case_id", id.data)
      .eq("user_id", user.id);
    if (images && images.length > 0) {
      await supabase.storage.from(CASE_IMAGES_BUCKET).remove(images.map((image) => image.path));
    }
    const { error } = await supabase.from("cases").delete().eq("id", id.data).eq("user_id", user.id);
    if (error) throw new Error("Verwijderen lukte niet.");
  }
  redirect(routes.app);
}

/** Na een upload vanuit de browser: de afbeelding aan de case koppelen. */
export async function registerCaseImage(
  caseId: string,
  input: { kind: string; path: string; width: number; height: number },
): Promise<{ ok: true } | { ok: false; message: string }> {
  const user = await requireUser();
  const id = caseIdSchema.safeParse(caseId);
  const parsed = caseImageSchema.safeParse(input);
  const supabase = await createClient();

  if (!id.success || !parsed.success || !isValidCaseImagePath(parsed.data.path, user.id, id.data)) {
    if (typeof input?.path === "string" && input.path.startsWith(`${user.id}/`)) {
      await supabase.storage.from(CASE_IMAGES_BUCKET).remove([input.path]);
    }
    return { ok: false, message: "Deze afbeelding kon niet worden opgeslagen." };
  }

  const { error } = await supabase.from("case_images").insert({ case_id: id.data, ...parsed.data });
  if (error) {
    await supabase.storage.from(CASE_IMAGES_BUCKET).remove([parsed.data.path]);
    return {
      ok: false,
      message:
        error.code === RLS_VIOLATION
          ? "Je kunt maximaal 20 afbeeldingen per case toevoegen."
          : "Opslaan lukte niet. Probeer het opnieuw.",
    };
  }

  refresh();
  return { ok: true };
}

export async function deleteCaseImage(formData: FormData) {
  const user = await requireUser();
  const id = caseIdSchema.safeParse(formData.get("imageId"));
  if (!id.success) return;
  const supabase = await createClient();
  const { data } = await supabase
    .from("case_images")
    .delete()
    .eq("id", id.data)
    .eq("user_id", user.id)
    .select("path")
    .maybeSingle();
  if (data) await supabase.storage.from(CASE_IMAGES_BUCKET).remove([data.path]);
  refresh();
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

export async function updateCaseFieldSettings(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const user = await requireUser();
  // Het formulier stuurt de aangezette velden; alles wat niet aan staat is uit.
  const enabled = formData.getAll("enabled").map(String);
  const parsed = caseFieldSettingsSchema.safeParse({
    disabled: caseFieldKeys.filter((key) => !enabled.includes(key)),
  });
  if (!parsed.success) return { status: "error", message: "Opslaan lukte niet. Probeer het opnieuw." };

  const supabase = await createClient();
  const { error } = await supabase
    .from("profiles")
    .update({ disabled_case_fields: parsed.data.disabled })
    .eq("id", user.id);
  if (error) return { status: "error", message: "Opslaan lukte niet. Probeer het opnieuw." };

  refresh();
  return { status: "success", message: "Je casevelden zijn opgeslagen." };
}
