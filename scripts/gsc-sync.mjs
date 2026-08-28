/**
 * Pobiera dane z Google Search Console → aktualizuje CSV → buduje dashboard.json
 * npm run gsc:sync
 */
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { parseCsv } from "./csv.mjs";
import {
  aggregateTotals,
  deltaMeta,
  formatDecimalPl,
  formatIntPl,
  formatPercentPl,
  getAuthClient,
  getSearchConsole,
  loadEnv,
  monthKey,
  monthLabel,
  pathOnly,
  positionBucket,
  querySearchAnalytics,
  readCsvTab,
  requireEnv,
  rootDir,
  sheetsDir,
  toIsoDate,
  daysAgo,
  writeCsvTab,
  writeGscMeta
} from "./gsc-lib.mjs";

loadEnv();

const siteUrl = requireEnv("GSC_SITE_URL");

function upsertKpiRows(existing, view, updates) {
  const kept = existing.filter((r) => r.view !== view);
  return [...kept, ...updates];
}

function mergeTrend(existingRows, gscByMonth) {
  const byMonth = new Map(existingRows.map((r) => [r.month, { ...r }]));

  for (const [key, gsc] of gscByMonth) {
    const label = monthLabel(`${key}-01`);
    const row = byMonth.get(label) || {
      month: label,
      traffic: "",
      conversions: "",
      rate: "",
      clicks: "",
      impressions: "",
      ctr: "",
      position: ""
    };
    row.clicks = String(Math.round(gsc.clicks));
    row.impressions = String(Math.round(gsc.impressions));
    row.ctr = formatDecimalPl(gsc.ctr * 100, 1);
    row.position = formatDecimalPl(gsc.position, 1);
    byMonth.set(label, row);
  }

  const order = ["Sty", "Lut", "Mar", "Kwi", "Maj", "Cze", "Lip", "Sie", "Wrz", "Paź", "Lis", "Gru"];
  return [...byMonth.values()].sort((a, b) => order.indexOf(a.month) - order.indexOf(b.month));
}

function mergePages(existing, seoPages) {
  const other = existing.filter((r) => r.view !== "seo");
  return [...other, ...seoPages];
}

function mergeKeywords(existing, gscKeywords) {
  const manual = new Map(existing.map((r) => [r.phrase.toLowerCase(), r]));
  const merged = [];

  for (const row of gscKeywords) {
    const prev = manual.get(row.phrase.toLowerCase());
    merged.push({
      phrase: row.phrase,
      volume: prev?.volume || "",
      start: prev?.start || row.start || "",
      current: row.current,
      target: prev?.target || "",
      change: row.change,
      url: row.url,
      bucket: row.bucket,
      trend: row.trend
    });
    manual.delete(row.phrase.toLowerCase());
  }

  // ręczne frazy spoza top GSC — zostaw na końcu
  for (const row of manual.values()) {
    merged.push(row);
  }
  return merged.slice(0, 80);
}

async function fetchPeriod(webmasters, startDate, endDate, dimensions, rowLimit = 25000) {
  return querySearchAnalytics(webmasters, siteUrl, {
    startDate,
    endDate,
    dimensions,
    rowLimit,
    dataState: "final"
  });
}

async function main() {
  console.log(`GSC sync: ${siteUrl}\n`);
  const auth = await getAuthClient();
  const webmasters = getSearchConsole(auth);

  const end = daysAgo(3);
  const curStart = daysAgo(31);
  const prevEnd = daysAgo(32);
  const prevStart = daysAgo(59);

  const endIso = toIsoDate(end);
  const curStartIso = toIsoDate(curStart);
  const prevEndIso = toIsoDate(prevEnd);
  const prevStartIso = toIsoDate(prevStart);
  const trendStartIso = toIsoDate(daysAgo(186));

  console.log("Pobieram trendy (dziennie)…");
  const dailyRows = await fetchPeriod(webmasters, trendStartIso, endIso, ["date"]);

  const gscByMonth = new Map();
  for (const row of dailyRows) {
    const date = row.keys[0];
    const mk = monthKey(date);
    const bucket = gscByMonth.get(mk) || { clicks: 0, impressions: 0, weightedPos: 0 };
    bucket.clicks += row.clicks || 0;
    bucket.impressions += row.impressions || 0;
    bucket.weightedPos += (row.position || 0) * (row.impressions || 0);
    gscByMonth.set(mk, bucket);
  }
  for (const [mk, b] of gscByMonth) {
    gscByMonth.set(mk, {
      clicks: b.clicks,
      impressions: b.impressions,
      ctr: b.impressions ? b.clicks / b.impressions : 0,
      position: b.impressions ? b.weightedPos / b.impressions : 0
    });
  }

  console.log("Pobieram KPI (ostatnie 28 dni vs poprzednie 28)…");
  const [curRows, prevRows] = await Promise.all([
    fetchPeriod(webmasters, curStartIso, endIso, []),
    fetchPeriod(webmasters, prevStartIso, prevEndIso, [])
  ]);
  const cur = aggregateTotals(curRows);
  const prev = aggregateTotals(prevRows);

  const clicksDelta = deltaMeta(cur.clicks, prev.clicks, { percent: true });
  const imprDelta = deltaMeta(cur.impressions, prev.impressions, { percent: true });
  const ctrDelta = deltaMeta(cur.ctr, prev.ctr, { suffix: "pp" });
  const posDelta = deltaMeta(cur.position, prev.position, { lowerIsBetter: true });

  console.log("Pobieram top strony…");
  const pageRows = await fetchPeriod(webmasters, curStartIso, endIso, ["page"], 500);
  pageRows.sort((a, b) => (b.clicks || 0) - (a.clicks || 0));

  const topPages = pageRows.slice(0, 15).map((row) => {
    const page = pathOnly(row.keys[0]);
    const ctr = row.impressions ? (row.clicks / row.impressions) * 100 : 0;
    return {
      view: "seo",
      page,
      clicks: String(row.clicks || 0),
      impressions: String(row.impressions || 0),
      ctr: `${formatDecimalPl(ctr, 1)}%`,
      position: formatDecimalPl(row.position || 0, 1),
      conversions: "",
      rate: "",
      changeLabel: "",
      direction: "flat"
    };
  });

  console.log("Pobieram top frazy…");
  const queryRows = await fetchPeriod(webmasters, curStartIso, endIso, ["query", "page"], 1000);
  queryRows.sort((a, b) => (b.clicks || 0) - (a.clicks || 0));

  let baselineMap = new Map();
  const baselineStart = process.env.GSC_BASELINE_START;
  const baselineEnd = process.env.GSC_BASELINE_END;
  if (baselineStart && baselineEnd) {
    console.log(`Baseline fraz: ${baselineStart} → ${baselineEnd}`);
    const baselineRows = await fetchPeriod(webmasters, baselineStart, baselineEnd, ["query"], 2000);
    for (const row of baselineRows) {
      baselineMap.set(row.keys[0].toLowerCase(), row.position || 0);
    }
  }

  const seen = new Set();
  const gscKeywords = [];
  for (const row of queryRows) {
    const phrase = row.keys[0];
    const key = phrase.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    const currentPos = Math.round(row.position || 0);
    const startPos = baselineMap.has(key)
      ? Math.round(baselineMap.get(key))
      : "";
    const change =
      startPos !== "" ? startPos - currentPos : "";
    gscKeywords.push({
      phrase,
      current: String(currentPos),
      start: startPos !== "" ? String(startPos) : "",
      change: change !== "" ? String(change) : "",
      url: pathOnly(row.keys[1] || "/"),
      bucket: positionBucket(row.position || 99),
      trend: change === "" ? "flat" : change > 0 ? "up" : change < 0 ? "down" : "flat"
    });
    if (gscKeywords.length >= 50) break;
  }

  // --- zapis CSV ---
  const existingTrend = readCsvTab("trend", parseCsv);
  const trendMerged = mergeTrend(existingTrend, gscByMonth);
  writeCsvTab(
    "trend",
    ["month", "traffic", "conversions", "rate", "clicks", "impressions", "ctr", "position"],
    trendMerged
  );

  const existingKpis = readCsvTab("kpis", parseCsv);
  const seoKpis = [
    {
      view: "seo",
      id: "",
      label: "Kliknięcia",
      displayValue: formatIntPl(cur.clicks),
      startDisplay: "",
      changeLabel: clicksDelta.changeLabel,
      direction: clicksDelta.direction,
      hint: "vs poprzedni okres · GSC"
    },
    {
      view: "seo",
      id: "",
      label: "Wyświetlenia",
      displayValue: formatIntPl(cur.impressions),
      startDisplay: "",
      changeLabel: imprDelta.changeLabel,
      direction: imprDelta.direction,
      hint: "vs poprzedni okres · GSC"
    },
    {
      view: "seo",
      id: "",
      label: "CTR",
      displayValue: formatPercentPl(cur.ctr),
      startDisplay: "",
      changeLabel: ctrDelta.changeLabel,
      direction: ctrDelta.direction,
      hint: "GSC"
    },
    {
      view: "seo",
      id: "",
      label: "Średnia pozycja",
      displayValue: formatDecimalPl(cur.position, 1),
      startDisplay: "",
      changeLabel: posDelta.changeLabel,
      direction: posDelta.direction,
      hint: "niższa = lepiej · GSC"
    }
  ];
  writeCsvTab("kpis", ["view", "id", "label", "displayValue", "startDisplay", "changeLabel", "direction", "hint"], upsertKpiRows(existingKpis, "seo", seoKpis));

  const existingPages = readCsvTab("pages", parseCsv);
  writeCsvTab(
    "pages",
    ["view", "page", "clicks", "impressions", "ctr", "position", "conversions", "rate", "changeLabel", "direction"],
    mergePages(existingPages, topPages)
  );

  const existingKeywords = readCsvTab("keywords", parseCsv);
  writeCsvTab(
    "keywords",
    ["phrase", "volume", "start", "current", "target", "change", "url", "bucket", "trend"],
    mergeKeywords(existingKeywords, gscKeywords)
  );

  writeGscMeta({ siteUrl, range: `${curStartIso} → ${endIso}` });

  console.log("\nBuduję dashboard.json…");
  const build = spawnSync(process.execPath, [path.join(rootDir, "scripts", "build-dashboard.mjs")], {
    cwd: rootDir,
    stdio: "inherit"
  });
  if (build.status !== 0) process.exit(build.status || 1);

  console.log("\nGotowe. Odśwież panel (npm run proto).");
  console.log(`Zaktualizowano: trend, KPI SEO, strony SEO, frazy (top ${gscKeywords.length}).`);
  console.log("Konwersje / ruch GA4 — nadal z arkusza (ręcznie lub później GA4).\n");
}

main().catch((err) => {
  console.error("\nBłąd:", err.message || err);
  process.exit(1);
});
