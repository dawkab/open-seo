import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { DATAFORSEO_USAGE_ROUTE } from "@/shared/dataforseo-usage";
import { getDataforseoUsageSummary } from "@/serverFunctions/dataforseo-usage";

function formatUsd(value: number | null | undefined): string {
  if (typeof value !== "number" || !Number.isFinite(value)) return "—";
  return `$${value.toFixed(2)}`;
}

export function DataforseoUsageSidebarWidget({
  onNavigate,
}: {
  onNavigate?: () => void;
}) {
  const summaryQuery = useQuery({
    queryKey: ["dataforseo-usage-summary"],
    queryFn: () => getDataforseoUsageSummary(),
    staleTime: 60_000,
  });

  const balance = summaryQuery.data?.balanceAvailable
    ? formatUsd(summaryQuery.data.balanceUsd)
    : "—";
  const today = formatUsd(summaryQuery.data?.todayUsd ?? 0);

  return (
    <Link
      to={DATAFORSEO_USAGE_ROUTE}
      onClick={onNavigate}
      className="mb-0.5 block rounded-sm px-2 py-1.5 text-[11px] leading-tight text-base-content/55 hover:bg-base-300/55 hover:text-base-content"
    >
      <div className="font-medium text-base-content/70">DataForSEO</div>
      <div className="mt-0.5 tabular-nums">
        Balance {balance}
        <span className="mx-1 text-base-content/30">·</span>
        Today {today}
      </div>
    </Link>
  );
}
