/** Classnamen samenvoegen, valse waarden worden genegeerd. */
export function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}
