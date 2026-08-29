import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { getProjects } from "@/serverFunctions/projects";
import {
  getDataforseoUsageSummary,
  listDataforseoUsage,
} from "@/serverFunctions/dataforseo-usage";
import {
  DATAFORSEO_USAGE_CATEGORIES,
  parseUsageCategoryFilter,
  usageCategoryLabel,
  type DataforseoUsageCategory,
} from "@/shared/dataforseo-usage";
import { DataforseoUsageChart } from "@/client/features/dataforseo-usage/DataforseoUsageChart";

const DAY_MS = 24 * 60 * 60 * 1000;

function startOfUtcDay(date: Date): Date {
  return new Date(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()),
  );
}

function isoDay(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function formatUsd(value: number | null | undefined): string {
  if (typeof value !== "number" || !Number.isFinite(value)) return "—";
  return `$${value.toFixed(2)}`;
}

function formatTimestamp(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function DataforseoUsagePage() {
  const now = useMemo(() => new Date(), []);
  const defaultFrom = isoDay(
    new Date(startOfUtcDay(now).getTime() - 29 * DAY_MS),
  );
  const defaultTo = isoDay(now);

  const [from, setFrom] = useState(defaultFrom);
  const [to, setTo] = useState(defaultTo);
  const [category, setCategory] = useState<DataforseoUsageCategory | "">("");
  const [projectId, setProjectId] = useState("");

  const summaryQuery = useQuery({
    queryKey: ["dataforseo-usage-summary"],
    queryFn: () => getDataforseoUsageSummary(),
    staleTime: 60_000,
  });

  const listQuery = useQuery({
    queryKey: ["dataforseo-usage-list", from, to, category, projectId],
    queryFn: () =>
      listDataforseoUsage({
        data: {
          from: `${from}T00:00:00.000Z`,
          to: `${to}T23:59:59.999Z`,
          category: category || undefined,
          projectId: projectId || undefined,
        },
      }),
  });

  const projectsQuery = useQuery({
    queryKey: ["projects"],
    queryFn: () => getProjects(),
  });

  const summary = summaryQuery.data;
  const rows = listQuery.data ?? [];
  const hasProjectFilter = (projectsQuery.data?.length ?? 0) > 0;

  return (
    <div className="h-full overflow-auto bg-base-100 px-4 py-8 pb-24 md:px-6 md:py-12 md:pb-8">
      <div className="mx-auto max-w-5xl space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            DataForSEO Usage
          </h1>
          <p className="mt-1 text-sm text-base-content/60">
            Actual DataForSEO request costs for this self-hosted instance.
            Balance is cached for 5 minutes.
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <KpiCard
            label="Balance"
            value={
              summary?.balanceAvailable ? formatUsd(summary.balanceUsd) : "—"
            }
          />
          <KpiCard label="Today" value={formatUsd(summary?.todayUsd)} />
          <KpiCard
            label="Last 7 days"
            value={formatUsd(summary?.last7DaysUsd)}
          />
          <KpiCard label="This month" value={formatUsd(summary?.monthUsd)} />
        </div>

        <DataforseoUsageChart
          daily={summary?.daily ?? []}
          isLoading={summaryQuery.isLoading}
        />

        {summary?.byCategory.length ? (
          <div className="rounded-lg border border-base-300 bg-base-100 p-4 space-y-3">
            <div className="flex items-baseline justify-between gap-4">
              <span className="font-semibold">By API</span>
              <span className="text-xs text-base-content/50">Last 30 days</span>
            </div>
            <ul className="space-y-2.5">
              {summary.byCategory.map((row) => (
                <li key={row.category} className="space-y-1">
                  <div className="flex items-baseline justify-between gap-4 text-sm">
                    <span>{row.label}</span>
                    <span className="tabular-nums text-base-content/70">
                      ${row.usd.toFixed(2)}
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-base-200">
                    <div
                      className="h-full rounded-full bg-[#7c3aed]"
                      style={{
                        width: `${Math.max(
                          (row.usd /
                            Math.max(
                              ...summary.byCategory.map((item) => item.usd),
                              0.0001,
                            )) *
                            100,
                          2,
                        )}%`,
                      }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        <div className="rounded-lg border border-base-300 bg-base-100 p-4 space-y-4">
          <div className="flex flex-wrap items-end gap-3">
            <label className="form-control">
              <span className="label-text text-xs text-base-content/50">
                From
              </span>
              <input
                type="date"
                className="input input-sm input-bordered"
                value={from}
                onChange={(event) => setFrom(event.target.value)}
              />
            </label>
            <label className="form-control">
              <span className="label-text text-xs text-base-content/50">
                To
              </span>
              <input
                type="date"
                className="input input-sm input-bordered"
                value={to}
                onChange={(event) => setTo(event.target.value)}
              />
            </label>
            <label className="form-control">
              <span className="label-text text-xs text-base-content/50">
                Category
              </span>
              <select
                className="select select-sm select-bordered"
                value={category}
                onChange={(event) =>
                  setCategory(parseUsageCategoryFilter(event.target.value))
                }
              >
                <option value="">All</option>
                {DATAFORSEO_USAGE_CATEGORIES.map((value) => (
                  <option key={value} value={value}>
                    {usageCategoryLabel(value)}
                  </option>
                ))}
              </select>
            </label>
            {hasProjectFilter ? (
              <label className="form-control">
                <span className="label-text text-xs text-base-content/50">
                  Project
                </span>
                <select
                  className="select select-sm select-bordered"
                  value={projectId}
                  onChange={(event) => setProjectId(event.target.value)}
                >
                  <option value="">All</option>
                  {(projectsQuery.data ?? []).map((project) => (
                    <option key={project.id} value={project.id}>
                      {project.name}
                    </option>
                  ))}
                </select>
              </label>
            ) : null}
          </div>

          <div className="overflow-x-auto">
            <table className="table table-sm">
              <thead>
                <tr>
                  <th>Time</th>
                  <th>Endpoint</th>
                  <th>Category</th>
                  <th>Target</th>
                  <th className="text-right">Cost</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {listQuery.isLoading ? (
                  <tr>
                    <td colSpan={6} className="text-base-content/50">
                      Loading…
                    </td>
                  </tr>
                ) : rows.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-base-content/50">
                      No requests in this range
                    </td>
                  </tr>
                ) : (
                  rows.map((row) => (
                    <tr key={row.id}>
                      <td className="whitespace-nowrap text-xs">
                        {formatTimestamp(row.createdAt)}
                      </td>
                      <td className="max-w-xs truncate font-mono text-xs">
                        {row.endpoint}
                      </td>
                      <td>{row.categoryLabel}</td>
                      <td className="max-w-[12rem] truncate text-xs">
                        {row.target ?? "—"}
                      </td>
                      <td className="text-right tabular-nums">
                        ${row.cost.toFixed(4)}
                      </td>
                      <td className="text-xs text-base-content/70">
                        {row.status}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

function KpiCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-base-300 bg-base-100 p-4">
      <div className="text-xs text-base-content/50">{label}</div>
      <div className="mt-1 text-2xl font-semibold tabular-nums">{value}</div>
    </div>
  );
}
