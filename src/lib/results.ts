/**
 * Rekenen en opmaken van resultaten. Gedeeld tussen server en browser
 * (zodat de live preview in het formulier exact gelijk is aan de weergave).
 */

export const resultUnits = ["percent", "euro", "number", "seconds"] as const;
export type ResultUnit = (typeof resultUnits)[number];

export const unitLabels: Record<ResultUnit, string> = {
  percent: "Percentage (%)",
  euro: "Bedrag (€)",
  number: "Aantal",
  seconds: "Tijd (seconden)",
};

export type ResultValues = {
  unit: ResultUnit;
  beforeValue: number;
  afterValue: number;
  higherIsBetter: boolean;
};

export type ResultTone = "positive" | "negative" | "neutral";

export type ResultChange = {
  /** Relatieve verandering in procenten, of null als "voor" 0 is. */
  relative: number | null;
  /** Kort label voor de grote weergave, bijv. "+62%" of "-2,4 s". */
  headline: string;
  tone: ResultTone;
  direction: "up" | "down" | "flat";
};

const nl = "nl-NL";

export function formatValue(value: number, unit: ResultUnit): string {
  const number = new Intl.NumberFormat(nl, { maximumFractionDigits: 2 }).format(value);
  switch (unit) {
    case "percent":
      return `${number}%`;
    case "euro":
      return new Intl.NumberFormat(nl, {
        style: "currency",
        currency: "EUR",
        minimumFractionDigits: Number.isInteger(value) ? 0 : 2,
        maximumFractionDigits: 2,
      }).format(value);
    case "seconds":
      return `${number} s`;
    default:
      return number;
  }
}

function signed(text: string, value: number) {
  return value > 0 ? `+${text}` : text.replace("-", "−");
}

export function computeChange(result: ResultValues): ResultChange {
  const { beforeValue, afterValue, higherIsBetter, unit } = result;
  const diff = afterValue - beforeValue;
  const direction = diff > 0 ? "up" : diff < 0 ? "down" : "flat";
  const improved = higherIsBetter ? diff > 0 : diff < 0;
  const tone: ResultTone = diff === 0 ? "neutral" : improved ? "positive" : "negative";

  if (beforeValue === 0) {
    // Geen basis om een percentage te berekenen: toon het absolute verschil.
    return { relative: null, headline: signed(formatValue(diff, unit), diff), tone, direction };
  }

  const relative = (diff / Math.abs(beforeValue)) * 100;
  const digits = Math.abs(relative) >= 10 ? 0 : 1;
  const text = `${new Intl.NumberFormat(nl, { maximumFractionDigits: digits }).format(relative)}%`;
  return { relative, headline: signed(text, relative), tone, direction };
}

/** Kiest het sterkste resultaat om op een kaart te tonen. */
export function pickHeadline<T extends ResultValues>(results: T[]): T | null {
  if (results.length === 0) return null;
  const score = (r: T) => {
    const change = computeChange(r);
    const size = Math.abs(change.relative ?? 0);
    return change.tone === "positive" ? 1_000_000 + size : size;
  };
  return results.reduce((best, r) => (score(r) > score(best) ? r : best));
}

/** Metrics waarbij lager beter is; gebruikt om het formulier slim voor te vullen. */
const lowerIsBetterHints = ["laadtijd", "bounce", "uitval", "afhaak", "kosten", "cpa", "cpc", "klachten", "tijd"];

export function guessHigherIsBetter(label: string): boolean {
  const lower = label.toLowerCase();
  return !lowerIsBetterHints.some((hint) => lower.includes(hint));
}

export const metricSuggestions: { label: string; unit: ResultUnit }[] = [
  { label: "Conversieratio", unit: "percent" },
  { label: "Omzet per maand", unit: "euro" },
  { label: "Aanvragen per maand", unit: "number" },
  { label: "Gemiddelde orderwaarde", unit: "euro" },
  { label: "Laadtijd", unit: "seconds" },
  { label: "Bouncepercentage", unit: "percent" },
  { label: "Bezoekers per maand", unit: "number" },
];
