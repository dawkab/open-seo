/**
 * Buduje raport GSC dla zakresu dat (używane przez panel-server).
 */
import {
  aggregateTotals,
  deltaMeta,
  formatDecimalPl,
  formatIntPl,
  formatPercentPl,
  getAuthClient,
  getSearchConsole,
  monthKey,
  monthLabel,
  pathOnly,
  positionBucket,
  querySearchAnalytics,
  toIsoDate,
  daysAgo
} from "./gsc-lib.mjs";

export function resolvePreset(preset, customStart, customEnd) {
  const end = daysAgo(3);
  let start;

  if (preset === "custom" && customStart && customEnd) {
    return {
      start: customStart,
      end: customEnd,
      label: formatRangeLabel(customStart, customEnd)
    };
  }

  if (preset === "1m") {
    const d = new Date(end);
    d.setUTCDate(1);
    start = new Date(d);
    start.setUTCMonth(start.getUTCMonth() - 1);
    const monthStart = new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth(), 1));
    const monthEnd = new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth() + 1, 0));
    return {
      start: toIsoDate(monthStart),
      end: toIsoDate(monthEnd),
      label: formatRangeLabel(toIsoDate(monthStart), toIsoDate(monthEnd))
    };
  }

  const daysMap = { "28d": 28, "3m": 90, "6m": 180, "12m": 365 };
  const span = daysMap[preset] || 28;
  start = daysAgo(3 + span);
  const startIso = toIsoDate(start);
  const endIso = toIsoDate(end);
  return { start: startIso, end: endIso, label: formatRangeLabel(startIso, endIso) };
}

export function previousPeriod(startIso, endIso) {
  const start = new Date(`${startIso}T00:00:00Z`);
  const end = new Date(`${endIso}T00:00:00Z`);
  const len = Math.round((end - start) / 86400000) + 1;
  const prevEnd = new Date(start);
  prevEnd.setUTCDate(prevEnd.getUTCDate() - 1);
  const prevStart = new Date(prevEnd);
  prevStart.setUTCDate(prevStart.getUTCDate() - (len - 1));
  return {
    start: toIsoDate(prevStart),
    end: toIsoDate(prevEnd),
    label: formatRangeLabel(toIsoDate(prevStart), toIsoDate(prevEnd))
  };
}

function formatRangeLabel(startIso, endIso) {
  const fmt = (iso) =>
    new Date(`${iso}T00:00:00Z`).toLocaleDateString("pl-PL", {
      day: "numeric",
      month: "short",
      year: "numeric"
    });
  return `${fmt(startIso)} – ${fmt(endIso)}`;
}

async function fetchPeriod(webmasters, siteUrl, startDate, endDate, dimensions, rowLimit = 25000) {
  return querySearchAnalytics(webmasters, siteUrl, {
    startDate,
    endDate,
    dimensions,
    rowLimit,
    dataState: "final"
  });
}

function buildTrendFromDaily(dailyRows, startIso, endIso) {
  const start = startIso;
  const end = endIso;
  const byMonth = new Map();

  for (const row of dailyRows) {
    const date = row.keys[0];
    if (date < start || date > end) continue;
    const mk = monthKey(date);
    const b = byMonth.get(mk) || { clicks: 0, impressions: 0, weightedPos: 0 };
    b.clicks += row.clicks || 0;
    b.impressions += row.impressions || 0;
    b.weightedPos += (row.position || 0) * (row.impressions || 0);
    byMonth.set(mk, b);
  }

  return [...byMonth.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([mk, b]) => ({
      month: monthLabel(`${mk}-01`),
      monthKey: mk,
      clicks: Math.round(b.clicks),
      impressions: Math.round(b.impressions),
      ctr: b.impressions ? b.clicks / b.impressions : 0,
      position: b.impressions ? b.weightedPos / b.impressions : 0
    }));
}

function buildSeoKpis(cur, prev, compare) {
  const clicksDelta = compare ? deltaMeta(cur.clicks, prev.clicks, { percent: true }) : { changeLabel: "—", direction: "flat" };
  const imprDelta = compare ? deltaMeta(cur.impressions, prev.impressions, { percent: true }) : { changeLabel: "—", direction: "flat" };
  const ctrDelta = compare ? deltaMeta(cur.ctr, prev.ctr, { suffix: "pp" }) : { changeLabel: "—", direction: "flat" };
  const posDelta = compare ? deltaMeta(cur.position, prev.position, { lowerIsBetter: true }) : { changeLabel: "—", direction: "flat" };

  return [
    {
      label: "Kliknięcia",
      displayValue: formatIntPl(cur.clicks),
      changeLabel: clicksDelta.changeLabel,
      direction: clicksDelta.direction,
      hint: compare ? "vs poprzedni okres · GSC" : "GSC"
    },
    {
      label: "Wyświetlenia",
      displayValue: formatIntPl(cur.impressions),
      changeLabel: imprDelta.changeLabel,
      direction: imprDelta.direction,
      hint: compare ? "vs poprzedni okres · GSC" : "GSC"
    },
    {
      label: "CTR",
      displayValue: formatPercentPl(cur.ctr),
      changeLabel: ctrDelta.changeLabel,
      direction: ctrDelta.direction,
      hint: "GSC"
    },
    {
      label: "Średnia pozycja",
      displayValue: formatDecimalPl(cur.position, 1),
      changeLabel: posDelta.changeLabel,
      direction: posDelta.direction,
      hint: "niższa = lepiej · GSC"
    }
  ];
}

function mapKeywords(queryRows, limit = 50) {
  const seen = new Set();
  const items = [];
  for (const row of queryRows) {
    const phrase = row.keys[0];
    const key = phrase.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    items.push({
      phrase,
      volume: 0,
      start: 0,
      current: Math.round(row.position || 0),
      target: 0,
      change: 0,
      url: pathOnly(row.keys[1] || "/"),
      bucket: positionBucket(row.position || 99),
      trend: "flat"
    });
    if (items.length >= limit) break;
  }
  return items;
}

function mapPages(pageRows, limit = 15) {
  return pageRows.slice(0, limit).map((row) => {
    const ctr = row.impressions ? (row.clicks / row.impressions) * 100 : 0;
    return {
      page: pathOnly(row.keys[0]),
      clicks: row.clicks || 0,
      impressions: row.impressions || 0,
      ctr: `${formatDecimalPl(ctr, 1)}%`,
      position: parseFloat(formatDecimalPl(row.position || 0, 1)),
      changeLabel: "",
      direction: "flat"
    };
  });
}

export async function buildGscReport(siteUrl, { preset = "28d", start, end, compare = true }) {
  const period = resolvePreset(preset, start, end);
  const comparePeriod = compare ? previousPeriod(period.start, period.end) : null;

  const auth = await getAuthClient();
  const webmasters = getSearchConsole(auth);

  const [dailyRows, curRows, prevRows, pageRows, queryRows] = await Promise.all([
    fetchPeriod(webmasters, siteUrl, period.start, period.end, ["date"]),
    fetchPeriod(webmasters, siteUrl, period.start, period.end, []),
    comparePeriod
      ? fetchPeriod(webmasters, siteUrl, comparePeriod.start, comparePeriod.end, [])
      : Promise.resolve([]),
    fetchPeriod(webmasters, siteUrl, period.start, period.end, ["page"], 500),
    fetchPeriod(webmasters, siteUrl, period.start, period.end, ["query", "page"], 1000)
  ]);

  pageRows.sort((a, b) => (b.clicks || 0) - (a.clicks || 0));
  queryRows.sort((a, b) => (b.clicks || 0) - (a.clicks || 0));

  const cur = aggregateTotals(curRows);
  const prev = comparePeriod ? aggregateTotals(prevRows) : null;
  const trend = buildTrendFromDaily(dailyRows, period.start, period.end);

  return {
    period,
    comparePeriod,
    compare,
    kpis: buildSeoKpis(cur, prev || cur, compare && !!prev),
    trend,
    topPages: mapPages(pageRows),
    keywords: mapKeywords(queryRows),
    summary: {
      top3: queryRows.filter((r) => r.position <= 3).length,
      top10: queryRows.filter((r) => r.position <= 10).length
    }
  };
}
