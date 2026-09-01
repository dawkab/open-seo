import type { BacklinksRow } from "./backlinksPageTypes";

const PLATFORM_LABELS: Record<string, string> = {
  cms: "CMS",
  blogs: "Blog",
  ecommerce: "E-commerce",
  "message-boards": "Forum",
  wikis: "Wiki",
  news: "News",
  organization: "Business",
};

const SEMANTIC_LABELS: Record<string, string> = {
  article: "Article",
  main: "Site page",
  section: "Guide",
  nav: "Navigation",
  footer: "Footer",
  header: "Header",
  aside: "Sidebar",
  summary: "Summary",
  details: "Details",
  figure: "Figure",
  figcaption: "Caption",
};

const ITEM_TYPE_LABELS: Record<string, string> = {
  anchor: "Link",
  image: "Image",
  redirect: "Redirect",
  canonical: "Canonical",
  alternate: "Alternate",
  meta: "Meta",
};

export function formatPageTypeCategory(row: BacklinksRow): string | null {
  const platform = row.platformTypes.find(
    (value) => value && value !== "unknown",
  );
  if (platform) {
    return PLATFORM_LABELS[platform] ?? capitalize(platform);
  }

  if (row.semanticLocation) {
    return (
      SEMANTIC_LABELS[row.semanticLocation] ??
      capitalize(row.semanticLocation)
    );
  }

  if (row.itemType && row.itemType !== "anchor") {
    return ITEM_TYPE_LABELS[row.itemType] ?? capitalize(row.itemType);
  }

  return null;
}

function capitalize(value: string) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

export function formatPlatformTag(row: BacklinksRow): string | null {
  const platform = row.platformTypes.find(
    (value) => value && value !== "unknown",
  );
  if (!platform) return null;
  if (platform === "cms") return "CMS";
  return platform.replace(/-/g, " ").toUpperCase();
}
