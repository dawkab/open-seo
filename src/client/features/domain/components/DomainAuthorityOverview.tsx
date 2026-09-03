import { useState, type ReactNode } from "react";
import { Loader2 } from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatMetric } from "@/client/features/domain/utils";
import { RefreshDataButton } from "@/client/components/RefreshDataButton";
import { useRefreshDomainOverview } from "@/client/features/domain/hooks/useRefreshDomainOverview";
import { DOMAIN_HISTORY_COST_CENTS } from "@/client/features/domain/hooks/useDomainOrganicHistory";
import type { ResearchScope } from "@/shared/researchScope";

/** Ahrefs Site Explorer–inspired palette. */
const COLORS = {
  metric: "#0052cc",
  drTrack: "#e8e8ed",
  drFill: "#6b5cff",
  traffic: "#f07828",
  trafficFill: "rgba(240, 120, 40, 0.18)",
  pos1to3: "#c45c1a",
  pos4to10: "#f07828",
  pos11to20: "#f5b080",
  pos21to50: "#b8c4ce",
  pos51plus: "#e2e8ee",
  label: "#6b7280",
  grid: "#eceff3",
} as const;

const POSITION_SERIES = [
  { key: "pos1to3", label: "1–3", color: COLORS.pos1to3 },
  { key: "pos4to10", label: "4–10", color: COLORS.pos4to10 },
  { key: "pos11to20", label: "11–20", color: COLORS.pos11to20 },
  { key: "pos21to50", label: "21–50", color: COLORS.pos21to50 },
  { key: "pos51plus", label: "51+", color: COLORS.pos51plus },
] as const;

export type DomainHistoryPoint = {
  monthKey: string;
  label: string;
  traffic: number;
  keywords: number;
  pos1to3: number;
  pos4to10: number;
  pos11to20: number;
  pos21to50: number;
  pos51plus: number;
};

export type DomainAuthorityMetrics = {
  hasData: boolean;
  domainRating: number | null;
  domainRank: number | null;
  backlinks: number | null;
  referringDomains: number | null;
  organicKeywords: number | null;
  organicTraffic: number | null;
  trafficValue: number | null;
  top3Keywords: number | null;
  top10Keywords: number | null;
  top50Keywords: number | null;
  top100Keywords: number | null;
  fetchedAt?: string;
};

export type DomainChartsState = {
  history: DomainHistoryPoint[];
  loading: boolean;
  errorMessage: string | null;
  fromCache: boolean;
  /** True when shared history is already loaded (second chart unlock is free). */
  historyLoaded: boolean;
  trafficUnlocked: boolean;
  positionsUnlocked: boolean;
  onGenerateTraffic: () => void;
  onGeneratePositions: () => void;
};

function formatUsd(value: number | null, hasData: boolean): string {
  if (!hasData || value == null) return "—";
  if (value >= 1_000_000) return `$${(value / 1_000_000).toFixed(1)}M`;
  if (value >= 1_000) return `$${(value / 1_000).toFixed(1)}K`;
  return `$${value.toLocaleString()}`;
}

function formatCompact(value: number): string {
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}M`;
  if (value >= 1_000) return `${(value / 1_000).toFixed(1)}K`;
  return value.toLocaleString();
}

function formatDay(iso: string | undefined): string | null {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

function DrGauge({ value }: { value: number | null }) {
  const score = value ?? 0;
  const circumference = 2 * Math.PI * 34;
  const progress = Math.min(100, Math.max(0, score)) / 100;
  const offset = circumference * (1 - progress);

  return (
    <div className="flex items-center gap-3">
      <div className="relative size-[76px] shrink-0">
        <svg viewBox="0 0 80 80" className="size-[76px] -rotate-90" aria-hidden>
          <circle
            cx="40"
            cy="40"
            r="34"
            fill="none"
            stroke={COLORS.drTrack}
            strokeWidth="6"
          />
          <circle
            cx="40"
            cy="40"
            r="34"
            fill="none"
            stroke={COLORS.drFill}
            strokeWidth="6"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
          />
        </svg>
      </div>
      <div>
        <p className="text-sm font-medium text-base-content/70">DR</p>
        <p className="text-3xl font-semibold tabular-nums leading-none">
          {value == null ? "—" : value}
        </p>
      </div>
    </div>
  );
}

function MetricCell({
  label,
  value,
  sub,
}: {
  label: string;
  value: string;
  sub?: ReactNode;
}) {
  return (
    <div className="min-w-0">
      <p className="text-sm text-base-content/65">{label}</p>
      <p
        className="mt-1 text-[28px] font-semibold tabular-nums leading-none tracking-tight"
        style={{ color: COLORS.metric }}
      >
        {value}
      </p>
      {sub ? <div className="mt-1.5 text-sm text-base-content/55">{sub}</div> : null}
    </div>
  );
}

function SectionTitle({ children }: { children: ReactNode }) {
  return (
    <h3 className="px-5 pt-4 pb-3 text-[15px] font-semibold text-base-content">
      {children}
    </h3>
  );
}

function resolveAuthority(overview: DomainAuthorityMetrics) {
  if (overview.domainRating != null) {
    return { value: overview.domainRating, source: "Domain Rating by Ahrefs" };
  }
  return {
    value: overview.domainRank,
    source: "DataForSEO Rank (0–100)",
  };
}

function TrafficTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: Array<{ payload?: { label?: string; traffic?: number } }>;
}) {
  if (!active || !payload?.[0]?.payload) return null;
  const point = payload[0].payload;
  return (
    <div className="rounded-md border border-base-300 bg-base-100 px-3 py-2 text-xs shadow-md">
      <p className="font-medium">{point.label}</p>
      <p className="mt-1" style={{ color: COLORS.traffic }}>
        Avg. organic traffic:{" "}
        <span className="font-semibold tabular-nums">
          {(point.traffic ?? 0).toLocaleString()}
        </span>
      </p>
    </div>
  );
}

function PositionsTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: Array<{
    dataKey?: string | number;
    value?: number;
    color?: string;
    payload?: { label?: string };
  }>;
}) {
  if (!active || !payload?.length) return null;
  const label = payload[0]?.payload?.label ?? "";
  const total = payload.reduce(
    (sum, entry) => sum + (typeof entry.value === "number" ? entry.value : 0),
    0,
  );
  return (
    <div className="rounded-md border border-base-300 bg-base-100 px-3 py-2 text-xs shadow-md min-w-[160px]">
      <p className="font-medium">{label}</p>
      <p className="mt-1 text-base-content/70">
        All positions:{" "}
        <span className="font-semibold tabular-nums text-base-content">
          {total.toLocaleString()}
        </span>
      </p>
      <div className="mt-2 space-y-1">
        {[...payload].reverse().map((entry) => {
          const series = POSITION_SERIES.find((s) => s.key === entry.dataKey);
          if (!series) return null;
          return (
            <div
              key={series.key}
              className="flex items-center justify-between gap-4"
            >
              <span className="inline-flex items-center gap-1.5">
                <span
                  className="size-2 rounded-full"
                  style={{ backgroundColor: series.color }}
                />
                {series.label}
              </span>
              <span className="font-medium tabular-nums">
                {(entry.value ?? 0).toLocaleString()}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function TrafficChart({ history }: { history: DomainHistoryPoint[] }) {
  return (
    <div className="h-[200px] w-full min-w-0">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart
          data={history}
          margin={{ top: 8, right: 12, bottom: 0, left: 0 }}
        >
          <CartesianGrid
            stroke={COLORS.grid}
            vertical={false}
            strokeDasharray="0"
          />
          <XAxis
            dataKey="label"
            tick={{ fontSize: 10, fill: COLORS.label }}
            tickLine={false}
            axisLine={false}
            minTickGap={28}
          />
          <YAxis
            orientation="right"
            tickFormatter={formatCompact}
            tick={{ fontSize: 10, fill: COLORS.traffic }}
            tickLine={false}
            axisLine={false}
            width={36}
          />
          <Tooltip content={<TrafficTooltip />} />
          <Area
            type="monotone"
            dataKey="traffic"
            stroke={COLORS.traffic}
            fill={COLORS.trafficFill}
            strokeWidth={2}
            isAnimationActive={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

function PositionsChart({ history }: { history: DomainHistoryPoint[] }) {
  const [visible, setVisible] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(POSITION_SERIES.map((s) => [s.key, true])),
  );

  return (
    <div>
      <div className="mb-2 flex flex-wrap justify-end gap-x-3 gap-y-1">
        {POSITION_SERIES.map((series) => {
          const on = visible[series.key] !== false;
          return (
            <button
              key={series.key}
              type="button"
              className="inline-flex items-center gap-1.5 text-[11px] text-base-content/65"
              onClick={() =>
                setVisible((prev) => ({
                  ...prev,
                  [series.key]: !on,
                }))
              }
            >
              <span
                className="inline-flex size-3 items-center justify-center rounded-[3px] border"
                style={{
                  backgroundColor: on ? series.color : "transparent",
                  borderColor: series.color,
                }}
              />
              {series.label}
            </button>
          );
        })}
      </div>
      <div className="h-[220px] w-full min-w-0">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={history}
            margin={{ top: 8, right: 12, bottom: 0, left: 0 }}
          >
            <CartesianGrid
              stroke={COLORS.grid}
              vertical={false}
              strokeDasharray="0"
            />
            <XAxis
              dataKey="label"
              tick={{ fontSize: 10, fill: COLORS.label }}
              tickLine={false}
              axisLine={false}
              minTickGap={28}
            />
            <YAxis
              orientation="right"
              allowDecimals={false}
              tickFormatter={formatCompact}
              tick={{ fontSize: 10, fill: COLORS.label }}
              tickLine={false}
              axisLine={false}
              width={36}
            />
            <Tooltip content={<PositionsTooltip />} />
            {POSITION_SERIES.map((series) =>
              visible[series.key] === false ? null : (
                <Area
                  key={series.key}
                  type="monotone"
                  dataKey={series.key}
                  name={series.label}
                  stackId="positions"
                  stroke={series.color}
                  fill={series.color}
                  fillOpacity={0.92}
                  isAnimationActive={false}
                />
              ),
            )}
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

function LockedChartPanel({
  title,
  onGenerate,
  isLoading,
  errorMessage,
  historyLoaded,
}: {
  title: string;
  onGenerate: () => void;
  isLoading: boolean;
  errorMessage: string | null;
  historyLoaded: boolean;
}) {
  const label = historyLoaded
    ? "Show chart"
    : `Generate chart (${DOMAIN_HISTORY_COST_CENTS}¢)`;
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm font-medium">{title}</p>
        <button
          type="button"
          className="btn btn-ghost btn-xs h-auto min-h-0 py-1 text-xs font-medium normal-case text-primary"
          onClick={onGenerate}
          disabled={isLoading}
        >
          {isLoading ? (
            <span className="inline-flex items-center gap-1.5">
              <Loader2 className="size-3.5 animate-spin" />
              Generating…
            </span>
          ) : (
            label
          )}
        </button>
      </div>
      <div className="relative h-48 overflow-hidden rounded-xl border border-base-300 bg-base-200/40">
        <div
          className="absolute inset-0 blur-md opacity-70"
          style={{
            background:
              "linear-gradient(180deg, rgba(240,120,40,0.35) 0%, rgba(240,120,40,0.05) 55%, transparent 100%)",
          }}
        />
        <div className="absolute inset-0 bg-base-100/30" />
      </div>
      {errorMessage ? (
        <p className="text-center text-xs text-error">{errorMessage}</p>
      ) : null}
      <button
        type="button"
        className="btn btn-ghost btn-sm h-auto min-h-0 w-full py-1 text-xs font-medium normal-case text-primary hover:bg-primary/10"
        onClick={onGenerate}
        disabled={isLoading}
      >
        {isLoading ? "Generating…" : label}
      </button>
    </div>
  );
}

function ChartSections({ charts }: { charts: DomainChartsState }) {
  return (
    <div className="space-y-6 border-t border-base-300 px-5 py-5">
      {charts.trafficUnlocked && charts.history.length > 1 ? (
        <div>
          <p className="mb-2 text-sm font-medium">Avg. organic traffic</p>
          <TrafficChart history={charts.history} />
        </div>
      ) : (
        <LockedChartPanel
          title="Avg. organic traffic"
          onGenerate={charts.onGenerateTraffic}
          isLoading={charts.loading}
          errorMessage={charts.errorMessage}
          historyLoaded={charts.historyLoaded}
        />
      )}

      {charts.positionsUnlocked && charts.history.length > 1 ? (
        <div>
          <p className="mb-2 text-sm font-medium">Organic positions</p>
          <PositionsChart history={charts.history} />
        </div>
      ) : (
        <LockedChartPanel
          title="Organic positions"
          onGenerate={charts.onGeneratePositions}
          isLoading={charts.loading}
          errorMessage={charts.errorMessage}
          historyLoaded={charts.historyLoaded}
        />
      )}
    </div>
  );
}

export function DomainAuthorityOverview({
  overview,
  title = "Overview",
  action,
  refresh,
  charts,
}: {
  overview: DomainAuthorityMetrics;
  title?: string;
  action?: ReactNode;
  /** When set, shows a control that bypasses the daily cache. */
  refresh?: {
    projectId: string;
    domain: string;
    scope?: ResearchScope;
    locationCode?: number;
  };
  /** Yearly charts: each blurred until unlocked (cache hit or Generate). */
  charts?: DomainChartsState;
}) {
  const hasData = overview.hasData;
  const authority = resolveAuthority(overview);
  const stamp = formatDay(overview.fetchedAt);
  const refreshMutation = useRefreshDomainOverview();
  const anyChartOpen = Boolean(
    charts &&
      ((charts.trafficUnlocked || charts.positionsUnlocked) &&
        charts.history.length > 1),
  );

  return (
    <div className="overflow-hidden rounded-xl border border-base-300 bg-base-100 shadow-sm">
      <div className="flex items-center justify-between gap-4 border-b border-base-300 px-5 py-4">
        <div>
          <h2 className="text-base font-semibold leading-tight">{title}</h2>
          {stamp ? (
            <p className="mt-0.5 text-[11px] text-base-content/45">
              Updated {stamp}
              {anyChartOpen && charts?.fromCache
                ? " · charts from cache"
                : " · stats refresh on visit (max once per 24h)"}
            </p>
          ) : null}
        </div>
        <div className="flex items-center gap-2">
          {refresh ? (
            <RefreshDataButton
              isRefreshing={refreshMutation.isPending}
              onClick={() => refreshMutation.mutate(refresh)}
            />
          ) : null}
          {action}
        </div>
      </div>

      <SectionTitle>Backlink profile</SectionTitle>
      <div className="grid grid-cols-2 gap-x-6 gap-y-5 px-5 pb-5">
        <div>
          <DrGauge value={hasData ? authority.value : null} />
          <p className="mt-2 text-[11px] text-base-content/45">
            {authority.source}
          </p>
        </div>
        <div className="space-y-5">
          <MetricCell
            label="Backlinks"
            value={formatMetric(overview.backlinks, hasData)}
          />
          <MetricCell
            label="Ref. domains"
            value={formatMetric(overview.referringDomains, hasData)}
          />
        </div>
      </div>

      <div className="border-t border-base-300">
        <SectionTitle>Search</SectionTitle>
        <div className="grid grid-cols-2 gap-x-6 gap-y-5 px-5 pb-5">
          <MetricCell
            label="Organic keywords"
            value={formatMetric(overview.organicKeywords, hasData)}
            sub={
              <>
                Top 3{" "}
                <span
                  className="font-medium tabular-nums"
                  style={{ color: COLORS.metric }}
                >
                  {formatMetric(overview.top3Keywords, hasData)}
                </span>
              </>
            }
          />
          <MetricCell
            label="Organic traffic"
            value={formatMetric(overview.organicTraffic, hasData)}
            sub={
              <>
                Value{" "}
                <span className="font-medium tabular-nums">
                  {formatUsd(overview.trafficValue, hasData)}
                </span>
              </>
            }
          />
        </div>
      </div>

      {charts ? <ChartSections charts={charts} /> : null}
    </div>
  );
}
