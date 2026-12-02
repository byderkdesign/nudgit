/**
 * Leest een getal zoals mensen het typen: "2,1", "1.250", "€ 1.250,50", "3,4 %".
 * Geeft null terug als het geen geldig getal is.
 */
export function parseDutchNumber(input: string): number | null {
  let value = input.replace(/[\s€%]/g, "").replace(/^\+/, "");
  if (value === "") return null;

  const hasComma = value.includes(",");
  const hasDot = value.includes(".");
  if (hasComma && hasDot) {
    // 1.250,50 -> 1250.50
    value = value.replace(/\./g, "").replace(",", ".");
  } else if (hasComma) {
    value = value.replace(",", ".");
  } else if (/^-?\d{1,3}(\.\d{3})+$/.test(value)) {
    // 1.250 of 12.500.000 -> duizendtallen
    value = value.replace(/\./g, "");
  }

  if (!/^-?\d+(\.\d+)?$/.test(value)) return null;
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}
