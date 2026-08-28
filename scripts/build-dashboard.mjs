/**
 * Buduje data/dashboard.json z CSV w data/sheets/.
 * npm run sheets:build
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseCsv } from "./csv.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const sheetsDir = path.join(__dirname, "..", "data", "sheets");
const outFile = path.join(__dirname, "..", "data", "dashboard.json");

const TAB_NAMES = [
  "client",
  "kpis",
  "effects",
  "trend",
  "funnel",
  "conversion_types",
  "pages",
  "keywords",
  "keyword_summary",
  "improvements",
  "directions",
  "work",
  "seo_movers",
  "copy"
];

function loadTab(name) {
  const file = path.join(sheetsDir, `${name}.csv`);
  if (!fs.existsSync(file)) {
    throw new Error(`Brak pliku: data/sheets/${name}.csv`);
  }
  return parseCsv(fs.readFileSync(file, "utf8"));
}

function kvMap(rows) {
  const map = {};
  for (const row of rows) map[row.key] = row.value;
  return map;
}

function num(value) {
  if (value === "" || value == null) return 0;
  const n = Number(String(value).replace(/\s/g, "").replace(",", "."));
  return Number.isFinite(n) ? n : 0;
}

function buildDashboard(tabs) {
  const clientKv = kvMap(tabs.client);
  const copy = kvMap(tabs.copy);

  const kpisFor = (view) =>
    tabs.kpis
      .filter((r) => r.view === view)
      .map((r) => ({
        id: r.id || undefined,
        label: r.label,
        displayValue: r.displayValue,
        startDisplay: r.startDisplay || undefined,
        changeLabel: r.changeLabel,
        direction: r.direction,
        hint: r.hint || undefined
      }));

  const pagesFor = (view) => tabs.pages.filter((r) => r.view === view);

  const overviewDirections = tabs.directions.filter((r) => r.view === "overview");
  const progressDirections = tabs.directions.filter((r) => r.view === "progress");

  const workCurrentRows = tabs.work.filter((r) => r.bucket === "current");
  const workHistoryRows = tabs.work.filter((r) => r.bucket === "history");
  const workNextRows = tabs.work.filter((r) => r.bucket === "next");
  const previewDone = tabs.work.filter((r) => r.bucket === "preview_done").map((r) => r.previewText);
  const previewPlan = tabs.work.filter((r) => r.bucket === "preview_plan").map((r) => r.previewText);

  const historyGroups = [];
  for (const row of workHistoryRows) {
    let group = historyGroups.find((g) => g.label === row.periodLabel);
    if (!group) {
      group = { label: row.periodLabel, summary: row.summary, items: [] };
      historyGroups.push(group);
    }
    group.items.push({ title: row.title, detail: row.detail, status: row.status });
  }

  const keywords = tabs.keywords.map((r) => ({
    phrase: r.phrase,
    volume: num(r.volume),
    start: num(r.start),
    current: num(r.current),
    target: num(r.target),
    change: num(r.change),
    url: r.url,
    bucket: r.bucket,
    trend: r.trend
  }));

  const funnel = tabs.funnel.map((r) => ({ label: r.label, value: num(r.value) }));
  const conversionTypes = tabs.conversion_types.map((r) => ({
    id: r.id,
    label: r.label,
    value: num(r.value),
    share: r.share,
    changeLabel: r.changeLabel,
    direction: r.direction,
    note: r.note || undefined
  }));

  return {
    meta: {
      source: "sheets-csv",
      builtAt: new Date().toISOString()
    },
    client: {
      name: clientKv.name || "",
      domain: clientKv.domain || "",
      status: clientKv.status || "",
      periodLabel: clientKv.periodLabel || "",
      firstMonthLabel: clientKv.firstMonthLabel || "",
      cooperationStart: clientKv.cooperationStart || ""
    },
    overview: {
      kpis: kpisFor("overview").map(({ hint, ...rest }) => rest),
      cooperationEffects: {
        title: copy.effects_title || "Łącznie od startu współpracy",
        sinceLabel: copy.effects_since || "",
        items: tabs.effects.map((r) => ({
          label: r.label,
          valueLabel: r.valueLabel,
          detail: r.detail
        }))
      },
      monthlyTrend: tabs.trend.map((r) => ({
        month: r.month,
        traffic: num(r.traffic),
        conversions: num(r.conversions)
      })),
      conversionBreakdown: conversionTypes
        .filter((t) => t.value > 0)
        .slice(0, 3)
        .map((t) => ({ label: t.label, value: t.value })),
      conversionFunnel: funnel,
      landingPages: pagesFor("overview").map((r) => ({
        page: r.page,
        clicks: num(r.clicks),
        changeLabel: r.changeLabel,
        direction: r.direction,
        conversions: num(r.conversions)
      })),
      keywordsPreview: keywords.slice(0, 5).map((k) => ({
        phrase: k.phrase,
        volume: k.volume,
        start: k.start,
        current: k.current,
        change: k.change
      })),
      cooperationDirections: {
        title: copy.directions_title || "Kierunki rozwoju",
        intro: copy.directions_intro || "",
        items: overviewDirections.map((r) => ({
          label: r.label,
          description: r.description,
          status: r.status,
          statusLabel: r.statusLabel,
          signal: r.signal
        }))
      },
      workPreview: {
        donePeriodLabel: copy.work_done_period || "",
        planPeriodLabel: copy.work_plan_period || "",
        done: previewDone,
        plan: previewPlan
      }
    },
    conversions: {
      kpis: kpisFor("conversions").map((k) => ({
        label: k.label,
        displayValue: k.displayValue,
        changeLabel: k.changeLabel,
        direction: k.direction,
        hint: k.hint
      })),
      types: conversionTypes,
      funnel,
      trend: tabs.trend.map((r) => ({
        month: r.month,
        conversions: num(r.conversions),
        rate: num(r.rate)
      })),
      topPages: pagesFor("conversions").map((r) => ({
        page: r.page,
        conversions: num(r.conversions),
        changeLabel: r.changeLabel,
        direction: r.direction,
        rate: r.rate
      }))
    },
    seo: {
      kpis: kpisFor("seo").map((k) => ({
        label: k.label,
        displayValue: k.displayValue,
        changeLabel: k.changeLabel,
        direction: k.direction,
        hint: k.hint
      })),
      trend: tabs.trend.map((r) => ({
        month: r.month,
        clicks: num(r.clicks),
        impressions: num(r.impressions),
        ctr: num(r.ctr),
        position: num(r.position)
      })),
      topPages: pagesFor("seo").map((r) => ({
        page: r.page,
        clicks: num(r.clicks),
        impressions: num(r.impressions),
        ctr: r.ctr,
        position: num(r.position),
        changeLabel: r.changeLabel,
        direction: r.direction
      })),
      gains: tabs.seo_movers
        .filter((r) => r.kind === "gain")
        .map((r) => ({ page: r.page, metric: r.metric, changeLabel: r.changeLabel, detail: r.detail })),
      losses: tabs.seo_movers
        .filter((r) => r.kind === "loss")
        .map((r) => ({ page: r.page, metric: r.metric, changeLabel: r.changeLabel, detail: r.detail }))
    },
    keywords: {
      summary: tabs.keyword_summary.map((r) => ({
        label: r.label,
        displayValue: r.displayValue,
        changeLabel: r.changeLabel,
        direction: r.direction
      })),
      items: keywords
    },
    progress: {
      intro: copy.progress_intro || "",
      sinceLabel: copy.progress_since || "",
      improvements: tabs.improvements.map((r) => ({
        label: r.label,
        startDisplay: r.startDisplay,
        currentDisplay: r.currentDisplay,
        changeLabel: r.changeLabel,
        direction: r.direction,
        detail: r.detail
      })),
      directions: progressDirections.map((r) => ({
        label: r.label,
        description: r.description,
        status: r.status,
        statusLabel: r.statusLabel,
        signal: r.signal
      }))
    },
    work: {
      currentMonth: {
        label: workCurrentRows.find((r) => r.periodLabel)?.periodLabel || copy.work_current_label || "",
        summary: workCurrentRows.find((r) => r.summary)?.summary || copy.work_current_summary || "",
        items: workCurrentRows.map((r) => ({
          title: r.title,
          detail: r.detail,
          status: r.status
        }))
      },
      history: historyGroups,
      nextMonth: {
        label: workNextRows.find((r) => r.periodLabel)?.periodLabel || copy.work_next_label || "",
        items: workNextRows.map((r) => ({
          title: r.title,
          detail: r.detail,
          status: r.status
        }))
      }
    }
  };
}

const tabs = {};
for (const name of TAB_NAMES) {
  tabs[name] = loadTab(name);
}

const dashboard = buildDashboard(tabs);

const gscMetaPath = path.join(__dirname, "..", "data", "gsc-meta.json");
if (fs.existsSync(gscMetaPath)) {
  try {
    dashboard.meta.gsc = JSON.parse(fs.readFileSync(gscMetaPath, "utf8"));
  } catch {
    /* ignore */
  }
}

fs.mkdirSync(path.dirname(outFile), { recursive: true });
fs.writeFileSync(outFile, JSON.stringify(dashboard, null, 2), "utf8");
console.log(`OK → data/dashboard.json (${new Date().toLocaleString("pl-PL")})`);
