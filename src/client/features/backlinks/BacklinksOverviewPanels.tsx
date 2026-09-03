import { Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { RESEARCH_SCOPE_LABELS } from "@/shared/researchScope";
import { HeaderHelpLabel } from "@/client/features/keywords/components";
import type { BacklinksOverviewData } from "./backlinksPageTypes";
import { formatRelativeTimestamp } from "./backlinksPageUtils";

type SummaryStat = { label: string; value: string; description: string };

export function BacklinksOverviewPanels({
  projectId,
  data,
  summaryStats,
}: {
  projectId: string;
  data: BacklinksOverviewData;
  summaryStats: SummaryStat[];
}) {
  return (
    <>
      <div>
        <Link
          to="/p/$projectId/backlinks"
          params={{ projectId }}
          search={{
            target: undefined,
            scope: undefined,
            tab: undefined,
            page: undefined,
            size: undefined,
            sort: undefined,
            order: undefined,
          }}
          replace
          className="btn btn-ghost btn-sm gap-2 px-0 text-base-content/70 hover:bg-transparent"
        >
          <ArrowLeft className="size-4" />
          Recent searches
        </Link>
      </div>
      <div className="flex flex-wrap items-center gap-2 text-sm text-base-content/65">
        <span className="badge badge-outline">
          {RESEARCH_SCOPE_LABELS[data.scope]}
        </span>
        <span>Target: {data.displayTarget}</span>
        <span>-</span>
        <span>Updated {formatRelativeTimestamp(data.fetchedAt)}</span>
      </div>
      <SummaryStatsBar summaryStats={summaryStats} />
      {data.scope === "exact_url" ? (
        <div className="alert alert-info">
          <span>
            Showing backlinks for this exact page. Switch the scope to Domain or
            Subdomains for site-wide results.
          </span>
        </div>
      ) : null}
      {data.scope === "subfolder" ? (
        <div className="alert alert-info">
          <span>
            Showing backlinks pointing into this subfolder. Counts come from
            filtered backlink totals; rank and the referring-domains breakdown
            need Domain or Subdomains scope.
          </span>
        </div>
      ) : null}
    </>
  );
}

/** Compact full-width stats strip so the links table stays near the top. */
function SummaryStatsBar({ summaryStats }: { summaryStats: SummaryStat[] }) {
  return (
    <div className="rounded-xl border border-base-300 bg-base-100">
      <div className="grid grid-cols-2 gap-x-4 gap-y-3 px-3 py-3 sm:grid-cols-4 lg:grid-cols-7">
        {summaryStats.map((item) => (
          <div key={item.label} className="min-w-0">
            <div className="text-[11px] uppercase tracking-wide text-base-content/55">
              <HeaderHelpLabel
                label={item.label}
                helpText={item.description}
              />
            </div>
            <p className="text-lg font-semibold tabular-nums leading-tight">
              {item.value}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
