import { projectTypeLabels, type ProjectType } from "@/lib/case-fields";

/** Kicker boven een case: "HORECA EN FOOD · WEBSHOP · 8 WEKEN". */
export function caseKicker(parts: { sector?: string | null; projectType?: ProjectType | null; duration?: string | null }) {
  return [parts.sector, parts.projectType && projectTypeLabels[parts.projectType], parts.duration]
    .filter(Boolean)
    .join(" · ");
}
