export const DATAFORSEO_USAGE_ROUTE = "/dataforseo-usage";

export const DATAFORSEO_USAGE_CATEGORIES = [
  "serp",
  "keywords_data",
  "dataforseo_labs",
  "backlinks",
  "on_page",
  "business_data",
  "ai_optimization",
  "other",
] as const;

export type DataforseoUsageCategory =
  (typeof DATAFORSEO_USAGE_CATEGORIES)[number];

export type DataforseoUsageStatus = "ok" | "charged_error" | "error";

const USAGE_CATEGORY_LABELS: Record<string, string> = {
  serp: "SERP",
  keywords_data: "Keywords",
  dataforseo_labs: "Labs",
  backlinks: "Backlinks",
  on_page: "Site Audit",
  business_data: "Local",
  ai_optimization: "AI",
  other: "Other",
};

/**
 * Maps a DataForSEO response path to the API module used for self-host usage
 * grouping. path[0] may or may not be "v3"; path[1] is the module.
 */
export function mapDataforseoPathToUsageCategory(
  path: readonly string[],
): DataforseoUsageCategory {
  const normalizedPath = path[0] === "v3" ? path : ["v3", ...path];
  const module = normalizedPath[1] ?? "";

  switch (module) {
    case "serp":
    case "keywords_data":
    case "dataforseo_labs":
    case "backlinks":
    case "on_page":
    case "business_data":
    case "ai_optimization":
      return module;
    default:
      return "other";
  }
}

export function usageCategoryLabel(category: string): string {
  return USAGE_CATEGORY_LABELS[category] ?? "Other";
}

export function parseUsageCategoryFilter(
  value: string,
): DataforseoUsageCategory | "" {
  for (const category of DATAFORSEO_USAGE_CATEGORIES) {
    if (category === value) return category;
  }
  return "";
}
