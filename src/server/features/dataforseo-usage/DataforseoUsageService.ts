import { fetchUserData } from "@/server/lib/dataforseo/appendix";
import { DataforseoUsageRepository } from "@/server/features/dataforseo-usage/DataforseoUsageRepository";
import type { DataforseoUsageRow } from "@/server/features/dataforseo-usage/DataforseoUsageRepository";
import {
  usageCategoryLabel,
  type DataforseoUsageCategory,
} from "@/shared/dataforseo-usage";

const BALANCE_TTL_MS = 5 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;
const CHART_DAYS = 30;
const LIST_LIMIT = 200;

type BalanceCacheEntry = {
  balanceUsd: number | null;
  fetchedAt: number;
  available: boolean;
};

let balanceCache: BalanceCacheEntry | null = null;

export type DataforseoUsageSummary = {
  balanceUsd: number | null;
  balanceAvailable: boolean;
  todayUsd: number;
  last7DaysUsd: number;
  monthUsd: number;
  byCategory: Array<{ category: string; label: string; usd: number }>;
  daily: Array<{ date: string; usd: number }>;
};

export type DataforseoUsageListItem = {
  id: string;
  createdAt: string;
  endpoint: string;
  category: string;
  categoryLabel: string;
  creditFeature: string | null;
  target: string | null;
  cost: number;
  resultCount: number | null;
  status: string;
  projectId: string | null;
};

function startOfUtcDay(date: Date): Date {
  return new Date(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()),
  );
}

function startOfUtcMonth(date: Date): Date {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), 1));
}

function utcDayKey(iso: string): string {
  return iso.slice(0, 10);
}

function readBalance(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

async function getCachedDataforseoBalance(): Promise<{
  balanceUsd: number | null;
  available: boolean;
}> {
  const now = Date.now();
  if (balanceCache && now - balanceCache.fetchedAt < BALANCE_TTL_MS) {
    return {
      balanceUsd: balanceCache.balanceUsd,
      available: balanceCache.available,
    };
  }

  try {
    const account = await fetchUserData();
    const balanceUsd = readBalance(account?.money?.balance);
    balanceCache = {
      balanceUsd,
      fetchedAt: now,
      available: true,
    };
    return { balanceUsd, available: true };
  } catch {
    if (balanceCache) {
      return {
        balanceUsd: balanceCache.balanceUsd,
        available: false,
      };
    }
    return { balanceUsd: null, available: false };
  }
}

async function getDataforseoUsageSummary(
  organizationId: string,
  now = new Date(),
): Promise<DataforseoUsageSummary> {
  const todayStart = startOfUtcDay(now).toISOString();
  const last7Start = new Date(
    startOfUtcDay(now).getTime() - 6 * DAY_MS,
  ).toISOString();
  const monthStart = startOfUtcMonth(now).toISOString();
  const chartStart = new Date(
    startOfUtcDay(now).getTime() - (CHART_DAYS - 1) * DAY_MS,
  ).toISOString();

  const [balance, rows] = await Promise.all([
    getCachedDataforseoBalance(),
    DataforseoUsageRepository.listSince(organizationId, chartStart),
  ]);

  let todayUsd = 0;
  let last7DaysUsd = 0;
  let monthUsd = 0;
  const categoryTotals = new Map<string, number>();
  const dailyTotals = new Map<string, number>();

  for (const row of rows) {
    const cost = row.cost ?? 0;
    if (row.createdAt >= todayStart) todayUsd += cost;
    if (row.createdAt >= last7Start) last7DaysUsd += cost;
    if (row.createdAt >= monthStart) monthUsd += cost;

    categoryTotals.set(
      row.category,
      (categoryTotals.get(row.category) ?? 0) + cost,
    );
    const day = utcDayKey(row.createdAt);
    dailyTotals.set(day, (dailyTotals.get(day) ?? 0) + cost);
  }

  const byCategory = [...categoryTotals.entries()]
    .map(([category, usd]) => ({
      category,
      label: usageCategoryLabel(category),
      usd,
    }))
    .toSorted((a, b) => b.usd - a.usd);

  const daily: Array<{ date: string; usd: number }> = [];
  const chartStartDate = startOfUtcDay(
    new Date(now.getTime() - (CHART_DAYS - 1) * DAY_MS),
  );
  for (let i = 0; i < CHART_DAYS; i++) {
    const date = new Date(chartStartDate.getTime() + i * DAY_MS)
      .toISOString()
      .slice(0, 10);
    daily.push({ date, usd: dailyTotals.get(date) ?? 0 });
  }

  return {
    balanceUsd: balance.balanceUsd,
    balanceAvailable: balance.available,
    todayUsd,
    last7DaysUsd,
    monthUsd,
    byCategory,
    daily,
  };
}

async function listDataforseoUsage(params: {
  organizationId: string;
  from: string;
  to: string;
  category?: DataforseoUsageCategory;
  projectId?: string;
}): Promise<DataforseoUsageListItem[]> {
  const rows = await DataforseoUsageRepository.list({
    ...params,
    limit: LIST_LIMIT,
  });
  return rows.map(toListItem);
}

function toListItem(row: DataforseoUsageRow): DataforseoUsageListItem {
  return {
    id: row.id,
    createdAt: row.createdAt,
    endpoint: row.endpoint,
    category: row.category,
    categoryLabel: usageCategoryLabel(row.category),
    creditFeature: row.creditFeature,
    target: row.target,
    cost: row.cost,
    resultCount: row.resultCount,
    status: row.status,
    projectId: row.projectId,
  };
}

export const DataforseoUsageService = {
  getDataforseoUsageSummary,
  listDataforseoUsage,
};
