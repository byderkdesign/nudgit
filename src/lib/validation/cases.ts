import { z } from "zod";
import { parseDutchNumber } from "@/lib/number";
import { resultUnits } from "@/lib/results";

const optionalText = (max: number, message: string) =>
  z
    .string()
    .trim()
    .max(max, message)
    .transform((value) => (value === "" ? null : value));

export const caseIdSchema = z.uuid();

export const caseSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Geef je case een naam.")
    .max(120, "De naam mag maximaal 120 tekens zijn."),
  clientName: optionalText(120, "De klantnaam mag maximaal 120 tekens zijn."),
  websiteUrl: z
    .string()
    .trim()
    .max(500, "Dit adres is te lang.")
    .transform((value) => {
      if (value === "") return null;
      return /^https?:\/\//i.test(value) ? value : `https://${value}`;
    })
    .refine((value) => {
      if (value === null) return true;
      try {
        const url = new URL(value);
        return url.hostname.includes(".") && !/\s/.test(value);
      } catch {
        return false;
      }
    }, "Vul een geldig webadres in, bijvoorbeeld bakkerijjansen.nl."),
});

const numberField = (requiredMessage: string) =>
  z
    .string()
    .trim()
    .min(1, requiredMessage)
    .transform((value, ctx) => {
      const number = parseDutchNumber(value);
      if (number === null) {
        ctx.addIssue({ code: "custom", message: "Vul een getal in, bijvoorbeeld 2,4." });
        return z.NEVER;
      }
      if (Math.abs(number) >= 1e12) {
        ctx.addIssue({ code: "custom", message: "Dit getal is te groot." });
        return z.NEVER;
      }
      return Math.round(number * 100) / 100;
    });

export const resultSchema = z.object({
  label: z
    .string()
    .trim()
    .min(1, "Wat heb je gemeten? Bijvoorbeeld conversieratio.")
    .max(80, "Maximaal 80 tekens."),
  unit: z.enum(resultUnits, "Kies een eenheid."),
  beforeValue: numberField("Vul de waarde van vóór je ontwerp in."),
  afterValue: numberField("Vul de waarde van ná je ontwerp in."),
  higherIsBetter: z.enum(["true", "false"]).transform((value) => value === "true"),
  period: optionalText(80, "Maximaal 80 tekens."),
});
