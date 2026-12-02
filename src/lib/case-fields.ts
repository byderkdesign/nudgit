/**
 * Welke onderdelen een case kan hebben, in welke stap ze staan, en
 * welke stappen er dus zijn. Gebruikers kunnen velden uitzetten in Instellingen.
 */

export const caseFieldKeys = [
  "sector",
  "projectType",
  "duration",
  "problem",
  "approach",
  "role",
  "screenshots",
  "results",
] as const;
export type CaseFieldKey = (typeof caseFieldKeys)[number];

export const caseSteps = ["basis", "verhaal", "beelden", "resultaten"] as const;
export type CaseStep = (typeof caseSteps)[number];

export const stepLabels: Record<CaseStep, string> = {
  basis: "Basis",
  verhaal: "Verhaal",
  beelden: "Beelden",
  resultaten: "Resultaten",
};

export const caseFields: Record<CaseFieldKey, { label: string; description: string; step: CaseStep }> = {
  sector: { label: "Sector", description: "Zodat bezoekers je werk in hun branche vinden.", step: "basis" },
  projectType: { label: "Type project", description: "Redesign, nieuwe website, webshop of landingspagina.", step: "basis" },
  duration: { label: "Looptijd", description: "Hoe lang het project duurde.", step: "verhaal" },
  problem: { label: "Probleem", description: "Wat er niet goed ging voordat jij begon.", step: "verhaal" },
  approach: { label: "Aanpak", description: "Wat je hebt gedaan en waarom.", step: "verhaal" },
  role: { label: "Jouw rol", description: "Wat jij precies deed, handig bij teamwerk.", step: "verhaal" },
  screenshots: { label: "Screenshots", description: "Vóór en ná, zodat je het verschil ziet.", step: "beelden" },
  results: { label: "Resultaten", description: "Cijfers van vóór en ná je ontwerp.", step: "resultaten" },
};

export const projectTypes = ["redesign", "new_site", "webshop", "landing", "other"] as const;
export type ProjectType = (typeof projectTypes)[number];

export const projectTypeLabels: Record<ProjectType, string> = {
  redesign: "Redesign",
  new_site: "Nieuwe website",
  webshop: "Webshop",
  landing: "Landingspagina",
  other: "Anders",
};

export const sectorSuggestions = [
  "Bouw en installatie",
  "E-commerce en retail",
  "Financiële dienstverlening",
  "Horeca en food",
  "Juridisch",
  "Non-profit",
  "Onderwijs",
  "Recreatie en toerisme",
  "SaaS en tech",
  "Vastgoed",
  "Zakelijke dienstverlening",
  "Zorg en welzijn",
];

export type EnabledFields = Record<CaseFieldKey, boolean>;

export function toEnabledFields(disabled: readonly string[]): EnabledFields {
  return Object.fromEntries(caseFieldKeys.map((key) => [key, !disabled.includes(key)])) as EnabledFields;
}

/** Stappen die minstens één aangezet veld hebben. Basis is er altijd (naam is verplicht). */
export function activeSteps(enabled: EnabledFields): CaseStep[] {
  return caseSteps.filter(
    (step) => step === "basis" || caseFieldKeys.some((key) => caseFields[key].step === step && enabled[key]),
  );
}

export function isCaseStep(value: string): value is CaseStep {
  return (caseSteps as readonly string[]).includes(value);
}
