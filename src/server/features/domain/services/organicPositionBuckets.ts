/** Safe integer from an unknown organic-metrics field. */
function metricCount(value: unknown): number {
  return typeof value === "number" && Number.isFinite(value)
    ? Math.max(0, Math.round(value))
    : 0;
}

export type OrganicPositionBuckets = {
  top3: number;
  top10: number;
  top50: number;
  top100: number;
};

export type OrganicHistoryPoint = {
  /** Sortable yyyy-mm key. */
  monthKey: string;
  /** Short label for chart axis, e.g. "Aug 2026". */
  label: string;
  traffic: number;
  keywords: number;
  pos1to3: number;
  pos4to10: number;
  pos11to20: number;
  pos21to50: number;
  pos51plus: number;
};

/**
 * Cumulative keyword counts from DataForSEO domain_rank_overview organic
 * position buckets (pos_1, pos_2_3, … pos_91_100).
 */
export function organicPositionBuckets(
  organic: Record<string, unknown> | null | undefined,
): OrganicPositionBuckets | null {
  if (!organic) return null;

  const chart = toChartBuckets(organic);
  if (chart.pos1to3 + chart.pos4to10 + chart.pos11to20 + chart.pos21to50 + chart.pos51plus === 0
    && metricCount(organic.count) === 0) {
    return null;
  }

  const top3 = chart.pos1to3;
  const top10 = top3 + chart.pos4to10;
  const top50 = top10 + chart.pos11to20 + chart.pos21to50;
  const top100 = top50 + chart.pos51plus;

  return { top3, top10, top50, top100 };
}

function toChartBuckets(organic: Record<string, unknown>) {
  const pos1 = metricCount(organic.pos_1);
  const pos2to3 = metricCount(organic.pos_2_3);
  const pos4to10 = metricCount(organic.pos_4_10);
  const pos11to20 = metricCount(organic.pos_11_20);
  const pos21to50 =
    metricCount(organic.pos_21_30) +
    metricCount(organic.pos_31_40) +
    metricCount(organic.pos_41_50);
  const pos51plus =
    metricCount(organic.pos_51_60) +
    metricCount(organic.pos_61_70) +
    metricCount(organic.pos_71_80) +
    metricCount(organic.pos_81_90) +
    metricCount(organic.pos_91_100);

  return {
    pos1to3: pos1 + pos2to3,
    pos4to10,
    pos11to20,
    pos21to50,
    pos51plus,
  };
}

const MONTH_LABELS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

/** Map historical_rank_overview items into chart-ready monthly points. */
export function mapHistoricalRankItems(
  items: Array<{
    year?: number | null;
    month?: number | null;
    metrics?: { organic?: Record<string, unknown> | null } | null;
  }>,
): OrganicHistoryPoint[] {
  const points: OrganicHistoryPoint[] = [];

  for (const item of items) {
    const year = item.year;
    const month = item.month;
    if (year == null || month == null || month < 1 || month > 12) continue;
    const organic = item.metrics?.organic ?? null;
    if (!organic) continue;

    const buckets = toChartBuckets(organic);
    const traffic =
      typeof organic.etv === "number" && Number.isFinite(organic.etv)
        ? Math.round(organic.etv)
        : 0;
    const keywords = metricCount(organic.count);

    points.push({
      monthKey: `${year}-${String(month).padStart(2, "0")}`,
      label: `${MONTH_LABELS[month - 1]} ${year}`,
      traffic,
      keywords,
      ...buckets,
    });
  }

  return points.toSorted((a, b) => a.monthKey.localeCompare(b.monthKey));
}

/** yyyy-mm-dd roughly N months ago (1st of that month). */
export function monthsAgoDate(months: number, now = new Date()): string {
  const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
  d.setUTCMonth(d.getUTCMonth() - months);
  return d.toISOString().slice(0, 10);
}
