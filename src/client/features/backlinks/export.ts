import { buildCsv, type CsvValue, downloadCsv } from "@/client/lib/csv";
import type {
  BacklinksSearchState,
  BacklinksTabRows,
} from "./backlinksPageTypes";
import { formatPageTypeCategory } from "./backlinksPageCategory";
import type { DomainRatings } from "./useAhrefsDomainRatings";

/**
 * Builds the export table for the active tab. Ahrefs DR is included for the
 * Backlinks and Referring Domains tabs when ratings are loaded.
 */
export function buildBacklinksTabExport(args: {
  tab: BacklinksSearchState["tab"];
  rows: BacklinksTabRows;
  domainRatings?: DomainRatings | null;
}): { headers: string[]; rows: CsvValue[][] } {
  const { tab, rows, domainRatings } = args;
  const ratingFor = (domain: string | null | undefined): CsvValue => {
    if (!domainRatings || !domain) return null;
    return domainRatings[domain.replace(/^www\./, "")] ?? null;
  };

  if (tab === "backlinks") {
    return {
      headers: [
        "Referring Page Title",
        "Referring Page URL",
        "Page Type",
        "Language",
        ...(domainRatings ? ["Ahrefs DR"] : []),
        "UR",
        "Ext. Links",
        "Keywords Top 100",
        "Anchor",
        "Target URL",
        "Redirect Target",
        "Dofollow",
        "Rel Attributes",
        "First Seen",
        "Last Seen",
        "New",
        "Lost",
        "Broken",
        "Links Count",
        "Group Count",
      ],
      rows: rows.backlinks.map((row) => [
        row.pageFromTitle,
        row.urlFrom,
        formatPageTypeCategory(row),
        row.pageFromLanguage,
        ...(domainRatings ? [ratingFor(row.domainFrom)] : []),
        row.pageFromRank,
        row.pageFromExternalLinks,
        row.pageFromKeywords,
        row.anchor,
        row.urlTo,
        row.urlToRedirectTarget,
        row.isDofollow,
        row.relAttributes.join(", "),
        row.firstSeen,
        row.lastSeen,
        row.isNew,
        row.isLost,
        row.isBroken,
        row.linksCount,
        row.groupCount,
      ]),
    };
  }

  if (tab === "domains") {
    return {
      headers: [
        "Domain",
        "Backlinks",
        "Referring Pages",
        "Rank",
        ...(domainRatings ? ["Ahrefs DR"] : []),
        "Spam Score",
        "First Seen",
        "Broken Backlinks",
        "Broken Pages",
      ],
      rows: rows.referringDomains.map((row) => [
        row.domain,
        row.backlinks,
        row.referringPages,
        row.rank,
        ...(domainRatings ? [ratingFor(row.domain)] : []),
        row.spamScore,
        row.firstSeen,
        row.brokenBacklinks,
        row.brokenPages,
      ]),
    };
  }

  return {
    headers: [
      "Page",
      "Backlinks",
      "Referring Domains",
      "Rank",
      "Broken Backlinks",
    ],
    rows: rows.topPages.map((row) => [
      row.page,
      row.backlinks,
      row.referringDomains,
      row.rank,
      row.brokenBacklinks,
    ]),
  };
}

export function exportBacklinksTabCsv(args: {
  tab: BacklinksSearchState["tab"];
  target: string;
  headers: string[];
  rows: CsvValue[][];
}) {
  downloadCsv(
    buildBacklinksTabCsvFilename(args.tab, args.target),
    buildCsv(args.headers, args.rows),
  );
}

export function buildBacklinksTabCsvFilename(
  tab: BacklinksSearchState["tab"],
  target: string,
) {
  const tabPrefix =
    tab === "backlinks"
      ? "backlinks"
      : tab === "domains"
        ? "referring-domains"
        : "top-pages";
  const normalizedTarget = target
    .toLowerCase()
    .trim()
    .replace(/https?:\/\//g, "")
    .replace(/[^a-z0-9.-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);

  return `backlinks-${tabPrefix}${normalizedTarget ? `-${normalizedTarget}` : ""}.csv`;
}
