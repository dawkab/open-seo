import type { ColumnDef } from "@tanstack/react-table";
import {
  ArrowUpRight,
  ChevronRight,
  FileText,
  Search,
} from "lucide-react";
import { SafeExternalLink } from "@/client/components/SafeExternalLink";
import { SortableHeader } from "@/client/components/table/SortableHeader";
import { HeaderHelpLabel } from "@/client/features/keywords/components";
import {
  formatPageTypeCategory,
  formatPlatformTag,
} from "./backlinksPageCategory";
import type { BacklinksRow } from "./backlinksPageTypes";
import type { BacklinksRowsSortField } from "@/types/schemas/backlinks";
import {
  formatCompactDate,
  formatCompactNumber,
  formatDecimal,
  formatNumber,
} from "./backlinksPageUtils";
import type { DomainRatings } from "./useAhrefsDomainRatings";

/**
 * Row model for the backlinks table. In the one-per-domain view, depth-0 rows
 * are each domain's strongest link and can expand into the domain's remaining
 * links (depth-1) plus a transient status row while they load.
 */
export type BacklinksDisplayRow =
  | {
      kind: "link";
      row: BacklinksRow;
      depth: 0 | 1;
      expandable: boolean;
      expanded: boolean;
    }
  | { kind: "status"; domain: string; status: "loading" | "error" | "empty" };

function linkCell(
  render: (row: BacklinksRow) => React.ReactNode,
): (ctx: { row: { original: BacklinksDisplayRow } }) => React.ReactNode {
  return ({ row }) =>
    row.original.kind === "link" ? render(row.original.row) : null;
}

function StatusCell({ status }: { status: "loading" | "error" | "empty" }) {
  if (status === "loading") {
    return (
      <span className="flex items-center gap-2 pl-6 text-xs text-base-content/60">
        <span className="loading loading-spinner loading-xs" />
        Loading links…
      </span>
    );
  }
  return (
    <span className="pl-6 text-xs text-base-content/60">
      {status === "error"
        ? "Couldn't load this domain's links."
        : "No other links from this domain."}
    </span>
  );
}

function ReferringPageCell({
  displayRow,
  onToggleDomain,
}: {
  displayRow: BacklinksDisplayRow;
  onToggleDomain?: (domain: string) => void;
}) {
  if (displayRow.kind === "status") {
    return <StatusCell status={displayRow.status} />;
  }

  const { row, depth, expandable, expanded } = displayRow;
  const title =
    row.pageFromTitle?.trim() ||
    row.domainFrom?.replace(/^www\./, "") ||
    "Untitled page";
  const platformTag = formatPlatformTag(row);
  const isBestLink =
    (row.domainFromRank ?? 0) >= 50 || (row.pageFromRank ?? 0) >= 50;

  return (
    <div className="flex items-start gap-1.5 py-0.5">
      {depth === 0 && expandable && row.domainFrom && onToggleDomain ? (
        <button
          type="button"
          className="btn btn-ghost btn-xs btn-square mt-0.5 shrink-0"
          aria-label={`${expanded ? "Hide" : "Show"} all links from ${row.domainFrom}`}
          aria-expanded={expanded}
          onClick={() => onToggleDomain(row.domainFrom ?? "")}
        >
          <ChevronRight
            className={`size-3.5 transition-transform ${expanded ? "rotate-90" : ""}`}
          />
        </button>
      ) : depth > 0 ? (
        <span className="w-6 shrink-0" />
      ) : null}
      <div className="min-w-0 space-y-0.5">
        {row.urlFrom ? (
          <SafeExternalLink
            url={row.urlFrom}
            label={title}
            className="link link-primary text-xs font-medium leading-snug line-clamp-2"
          />
        ) : (
          <span className="text-xs font-medium leading-snug">{title}</span>
        )}
        {row.urlFrom ? (
          <SafeExternalLink
            url={row.urlFrom}
            label={row.urlFrom}
            className="link text-[11px] text-success break-all leading-tight"
          />
        ) : null}
        <div className="flex flex-wrap gap-1 pt-0.5">
          {row.pageFromLanguage ? (
            <span className="badge badge-xs badge-ghost font-mono uppercase">
              {row.pageFromLanguage}
            </span>
          ) : null}
          {platformTag ? (
            <span className="badge badge-xs badge-ghost uppercase">
              {platformTag}
            </span>
          ) : null}
          {isBestLink ? (
            <span className="badge badge-xs border-0 bg-warning/20 text-warning-content">
              Best link
            </span>
          ) : null}
        </div>
      </div>
    </div>
  );
}

function PageTypeCell({ row }: { row: BacklinksRow }) {
  const label = formatPageTypeCategory(row);
  if (!label) return <span className="text-base-content/40">—</span>;

  return (
    <span className="inline-flex items-center gap-1 rounded border border-base-300 bg-base-200/40 px-1.5 py-0.5 text-[11px] text-base-content/80">
      <FileText className="size-3 shrink-0 opacity-60" />
      {label}
    </span>
  );
}

function AnchorTargetCell({ row }: { row: BacklinksRow }) {
  const flags = [
    row.isDofollow === false ? "NOFOLLOW" : null,
    row.relAttributes.includes("ugc") ? "UGC" : null,
    row.itemType && row.itemType !== "anchor"
      ? row.itemType.toUpperCase()
      : row.semanticLocation
        ? row.semanticLocation.toUpperCase()
        : "CONTENT",
  ].filter(Boolean);

  const targetUrl = row.urlToRedirectTarget || row.urlTo;

  return (
    <div className="space-y-1 py-0.5">
      {row.anchor ? (
        <SafeExternalLink
          url={row.urlFrom ?? "#"}
          label={row.anchor}
          className="link link-primary text-xs break-words"
        />
      ) : (
        <span className="text-xs text-base-content/55">No anchor text</span>
      )}
      <div className="flex flex-wrap gap-1">
        {flags.map((flag) => (
          <span
            key={flag}
            className="rounded bg-base-200 px-1 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-base-content/60"
          >
            {flag}
          </span>
        ))}
      </div>
      {targetUrl ? (
        <div className="space-y-0.5">
          {row.urlToRedirectTarget ? (
            <span className="inline-flex items-center gap-0.5 text-[10px] font-semibold uppercase text-warning">
              <ArrowUpRight className="size-3" />
              301
            </span>
          ) : null}
          <SafeExternalLink
            url={targetUrl}
            label={targetUrl}
            className="link text-[11px] text-success break-all leading-tight"
          />
        </div>
      ) : null}
    </div>
  );
}

function SeenCell({ row }: { row: BacklinksRow }) {
  return (
    <div className="space-y-0.5 whitespace-nowrap text-[11px]">
      <div>{formatCompactDate(row.firstSeen)}</div>
      <div className="text-base-content/55">{formatCompactDate(row.lastSeen)}</div>
    </div>
  );
}

function LinksCell({ row }: { row: BacklinksRow }) {
  const count = row.groupCount ?? row.linksCount;
  if (count == null || count <= 1) return <span className="text-base-content/40">—</span>;
  return (
    <span className="inline-flex min-w-8 items-center justify-center rounded border border-base-300 bg-base-100 px-1.5 py-0.5 text-xs tabular-nums">
      {formatNumber(count)}
    </span>
  );
}

function buildBaseColumns(
  domainRatings: DomainRatings | null,
  onToggleDomain?: (domain: string) => void,
): ColumnDef<BacklinksDisplayRow>[] {
  return [
    {
      id: "referringPage",
      enableSorting: false,
      header: () => (
        <HeaderHelpLabel
          label="Referring page"
          helpText="Title and URL of the page linking to your target."
        />
      ),
      size: 280,
      minSize: 220,
      cell: ({ row }) => (
        <ReferringPageCell
          displayRow={row.original}
          onToggleDomain={onToggleDomain}
        />
      ),
    },
    {
      id: "pageType",
      enableSorting: false,
      header: () => (
        <HeaderHelpLabel
          label="Page type"
          helpText="Content category inferred from platform type and HTML semantics (DataForSEO)."
        />
      ),
      size: 110,
      minSize: 90,
      cell: linkCell((row) => <PageTypeCell row={row} />),
    },
    {
      id: "ahrefsDr",
      enableSorting: false,
      header: () => (
        <span className="flex w-full justify-end">
          <HeaderHelpLabel
            label="DR"
            helpText="Ahrefs Domain Rating for the linking domain."
          />
        </span>
      ),
      size: 56,
      minSize: 48,
      cell: linkCell((row) => {
        const domain = row.domainFrom?.replace(/^www\./, "");
        const dr = domain && domainRatings ? (domainRatings[domain] ?? null) : null;
        return (
          <div className="text-right text-xs tabular-nums">
            {dr == null ? "—" : formatDecimal(dr)}
          </div>
        );
      }),
    },
    {
      id: "pageFromRank" satisfies BacklinksRowsSortField,
      accessorFn: (displayRow) =>
        displayRow.kind === "link" ? displayRow.row.pageFromRank : null,
      header: ({ column }) => (
        <SortableHeader
          column={column}
          label="UR"
          helpText="URL rating of the referring page (DataForSEO page_from_rank)."
          align="right"
        />
      ),
      size: 56,
      minSize: 48,
      sortDescFirst: true,
      cell: linkCell((row) => (
        <div className="text-right text-xs tabular-nums">
          {formatNumber(row.pageFromRank)}
        </div>
      )),
    },
    {
      id: "pageFromExternalLinks" satisfies BacklinksRowsSortField,
      accessorFn: (displayRow) =>
        displayRow.kind === "link" ? displayRow.row.pageFromExternalLinks : null,
      header: ({ column }) => (
        <SortableHeader
          column={column}
          label="Ext."
          helpText="External links on the referring page."
          align="right"
        />
      ),
      size: 56,
      minSize: 48,
      sortDescFirst: true,
      cell: linkCell((row) => (
        <div className="text-right text-xs tabular-nums">
          {formatNumber(row.pageFromExternalLinks)}
        </div>
      )),
    },
    {
      id: "pageKeywords" satisfies BacklinksRowsSortField,
      accessorFn: (displayRow) =>
        displayRow.kind === "link" ? displayRow.row.pageFromKeywords : null,
      header: ({ column }) => (
        <SortableHeader
          column={column}
          label="Kw."
          helpText="Keywords the referring page ranks for in the top 100 (DataForSEO)."
          align="right"
        />
      ),
      size: 56,
      minSize: 48,
      sortDescFirst: true,
      cell: linkCell((row) => (
        <div className="text-right text-xs tabular-nums">
          {formatCompactNumber(row.pageFromKeywords)}
        </div>
      )),
    },
    {
      id: "anchorTarget",
      enableSorting: false,
      header: () => (
        <HeaderHelpLabel
          label="Anchor and target URL"
          helpText="Anchor text, link attributes, and destination on your site."
        />
      ),
      size: 220,
      minSize: 180,
      cell: linkCell((row) => <AnchorTargetCell row={row} />),
    },
    {
      id: "firstSeen" satisfies BacklinksRowsSortField,
      accessorFn: (displayRow) =>
        displayRow.kind === "link" ? displayRow.row.firstSeen : null,
      header: ({ column }) => (
        <SortableHeader
          column={column}
          label="First seen / Last seen"
          helpText="When the backlink was first and last seen by the crawler."
        />
      ),
      size: 120,
      minSize: 100,
      sortDescFirst: true,
      cell: linkCell((row) => <SeenCell row={row} />),
    },
    {
      id: "links",
      enableSorting: false,
      header: () => (
        <span className="flex w-full justify-center">
          <HeaderHelpLabel label="Links" helpText="Links from this domain or page." />
        </span>
      ),
      size: 64,
      minSize: 56,
      cell: linkCell((row) => <LinksCell row={row} />),
    },
    {
      id: "inspect",
      enableSorting: false,
      header: () => (
        <span className="flex w-full justify-center">
          <HeaderHelpLabel label="Inspect" helpText="Open the referring page." />
        </span>
      ),
      size: 56,
      minSize: 48,
      cell: linkCell((row) =>
        row.urlFrom ? (
          <a
            href={row.urlFrom}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-ghost btn-xs btn-square"
            title="Open referring page"
          >
            <Search className="size-3.5" />
          </a>
        ) : null,
      ),
    },
  ];
}

export function buildBacklinksColumns(
  domainRatings: DomainRatings | null,
  onToggleDomain?: (domain: string) => void,
): ColumnDef<BacklinksDisplayRow>[] {
  return buildBaseColumns(domainRatings, onToggleDomain);
}
