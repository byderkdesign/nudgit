import "server-only";
import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import { caseImageUrl } from "@/lib/case-images";
import { requireUser } from "@/server/auth";
import { caseIdSchema } from "@/lib/validation/cases";
import { pickHeadline, resultUnits, type ResultUnit } from "@/lib/results";
import { projectTypes, type ProjectType } from "@/lib/case-fields";

export type CaseResult = {
  id: string;
  label: string;
  unit: ResultUnit;
  beforeValue: number;
  afterValue: number;
  higherIsBetter: boolean;
  period: string | null;
};

export type CaseSummary = {
  id: string;
  title: string;
  clientName: string | null;
  status: "draft" | "published";
  updatedAt: string;
  resultCount: number;
  headline: CaseResult | null;
};

export type CaseImage = {
  id: string;
  kind: "before" | "after";
  url: string;
  width: number;
  height: number;
};

export type CaseDetail = Omit<CaseSummary, "headline" | "resultCount"> & {
  websiteUrl: string | null;
  sector: string | null;
  projectType: ProjectType | null;
  duration: string | null;
  problem: string | null;
  approach: string | null;
  role: string | null;
  images: CaseImage[];
  results: CaseResult[];
};

type ResultRow = {
  id: string;
  label: string;
  unit: string;
  before_value: number | string;
  after_value: number | string;
  higher_is_better: boolean;
  period: string | null;
};

function toResult(row: ResultRow): CaseResult {
  return {
    id: row.id,
    label: row.label,
    unit: (resultUnits as readonly string[]).includes(row.unit) ? (row.unit as ResultUnit) : "number",
    // numeric komt als string of number terug, afhankelijk van de grootte.
    beforeValue: Number(row.before_value),
    afterValue: Number(row.after_value),
    higherIsBetter: row.higher_is_better,
    period: row.period,
  };
}

const resultColumns = "id, label, unit, before_value, after_value, higher_is_better, period";

/** Alle cases van de ingelogde gebruiker, laatst bijgewerkt eerst. */
export const getMyCases = cache(async (): Promise<CaseSummary[]> => {
  const user = await requireUser();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("cases")
    .select(`id, title, client_name, status, updated_at, case_results (${resultColumns})`)
    .eq("user_id", user.id)
    .order("updated_at", { ascending: false })
    .limit(500);

  if (error) throw new Error("Cases konden niet geladen worden.");

  return data.map((row) => {
    const results = row.case_results.map(toResult);
    return {
      id: row.id,
      title: row.title,
      clientName: row.client_name,
      status: row.status === "published" ? "published" : "draft",
      updatedAt: row.updated_at,
      resultCount: results.length,
      headline: pickHeadline(results),
    };
  });
});

/** Eén case met resultaten, of null als hij niet bestaat of niet van jou is. */
export const getMyCase = cache(async (id: string): Promise<CaseDetail | null> => {
  if (!caseIdSchema.safeParse(id).success) return null;
  const user = await requireUser();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("cases")
    .select(
      `id, title, client_name, website_url, status, updated_at, sector, project_type, duration, problem, approach, role, case_results (${resultColumns}), case_images (id, kind, path, width, height, created_at)`,
    )
    .eq("id", id)
    .eq("user_id", user.id)
    .order("created_at", { referencedTable: "case_results", ascending: true })
    .order("created_at", { referencedTable: "case_images", ascending: true })
    .maybeSingle();

  if (error) throw new Error("Case kon niet geladen worden.");
  if (!data) return null;

  return {
    id: data.id,
    title: data.title,
    clientName: data.client_name,
    websiteUrl: data.website_url,
    sector: data.sector,
    projectType: (projectTypes as readonly string[]).includes(data.project_type ?? "")
      ? (data.project_type as ProjectType)
      : null,
    duration: data.duration,
    problem: data.problem,
    approach: data.approach,
    role: data.role,
    status: data.status === "published" ? "published" : "draft",
    updatedAt: data.updated_at,
    images: data.case_images.map((image) => ({
      id: image.id,
      kind: image.kind === "after" ? "after" : "before",
      url: caseImageUrl(image.path),
      width: image.width,
      height: image.height,
    })),
    results: data.case_results.map(toResult),
  };
});
