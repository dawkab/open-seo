/**
 * Globalny filtr dat + merge raportu GSC z dashboard.json
 */
const DATE_PRESETS = [
  ["28d", "28 dni"],
  ["1m", "Ostatni miesiąc"],
  ["3m", "3 miesiące"],
  ["6m", "Pół roku"],
  ["12m", "Rok"],
  ["custom", "Wybrany okres"]
];

const PRESET_LABELS = {
  "28d": "Ostatnie 28 dni",
  "1m": "Ostatni miesiąc",
  "3m": "Ostatnie 3 miesiące",
  "6m": "Ostatnie 6 miesięcy",
  "12m": "Ostatni rok",
  custom: "Wybrany okres"
};

let dateFilter = {
  preset: "28d",
  start: "",
  end: "",
  compare: true
};

let gscReport = null;
let gscLoading = false;
let gscError = null;
let apiAvailable = false;

function monthCountForPreset(preset) {
  if (preset === "28d" || preset === "1m") return 2;
  if (preset === "3m") return 3;
  if (preset === "6m") return 6;
  if (preset === "12m") return 12;
  return 6;
}

function filterSheetTrend(rows, preset) {
  if (!rows?.length) return rows;
  const n = monthCountForPreset(preset);
  return rows.slice(-n);
}

function mergeManualKeywords(baseItems, gscItems) {
  const manual = new Map((baseItems || []).map((r) => [r.phrase.toLowerCase(), r]));
  return (gscItems || []).map((row) => {
    const prev = manual.get(row.phrase.toLowerCase());
    return {
      ...row,
      volume: prev?.volume || row.volume || 0,
      start: prev?.start ?? row.start,
      target: prev?.target ?? row.target,
      change: prev?.change ?? row.change
    };
  });
}

function applyLocalPeriodFilter(base) {
  if (!base) return base;
  const d = structuredClone(base);
  const label =
    dateFilter.preset === "custom" && dateFilter.start && dateFilter.end
      ? `${dateFilter.start} – ${dateFilter.end}`
      : PRESET_LABELS[dateFilter.preset] || "Wybrany okres";

  d.seo.trend = filterSheetTrend(base.seo.trend, dateFilter.preset);
  d.overview.monthlyTrend = filterSheetTrend(base.overview.monthlyTrend, dateFilter.preset);
  d.conversions.trend = filterSheetTrend(base.conversions.trend, dateFilter.preset);
  d.meta.activePeriod = { label };
  d.meta.comparePeriod = null;
  d.meta.periodSource = "local";
  return d;
}

function applyGscToDashboard(base) {
  if (!gscReport || !base) return base;

  const d = structuredClone(base);
  const r = gscReport;

  d.seo.kpis = r.kpis.map((k) => ({ ...k, hint: k.hint }));
  d.seo.trend = r.trend.map((t) => ({
    month: t.month,
    clicks: t.clicks,
    impressions: t.impressions,
    ctr: t.ctr,
    position: t.position
  }));
  d.seo.topPages = r.topPages.map((p) => ({
    page: p.page,
    clicks: p.clicks,
    impressions: p.impressions,
    ctr: p.ctr,
    position: p.position,
    changeLabel: p.changeLabel || "",
    direction: p.direction || "flat"
  }));

  d.keywords.items = mergeManualKeywords(base.keywords.items, r.keywords);
  const top3 = d.keywords.items.filter((k) => k.current <= 3).length;
  const top10 = d.keywords.items.filter((k) => k.current <= 10).length;
  d.keywords.summary = [
    { label: "Frazy w TOP 3", displayValue: String(top3), changeLabel: "—", direction: "flat" },
    { label: "Frazy w TOP 10", displayValue: String(top10), changeLabel: "—", direction: "flat" },
    ...d.keywords.summary.slice(2)
  ];

  d.overview.monthlyTrend = r.trend.map((gscPoint, i) => {
    const sheetRows = filterSheetTrend(base.overview.monthlyTrend, dateFilter.preset);
    const sheet = sheetRows[sheetRows.length - r.trend.length + i] || sheetRows[i];
    return {
      month: gscPoint.month,
      traffic: gscPoint.clicks,
      conversions: sheet?.conversions ?? 0
    };
  });

  if (r.kpis[0]) {
    const clicksKpi = d.overview.kpis.find((k) => k.id === "organicTraffic");
    if (clicksKpi) {
      clicksKpi.displayValue = r.kpis[0].displayValue;
      clicksKpi.changeLabel = r.kpis[0].changeLabel;
      clicksKpi.direction = r.kpis[0].direction;
    }
  }

  d.conversions.trend = filterSheetTrend(base.conversions.trend, dateFilter.preset);
  d.meta.activePeriod = r.period;
  d.meta.comparePeriod = r.compare ? r.comparePeriod : null;
  d.meta.periodSource = "gsc";
  return d;
}

function getDisplayData() {
  const base = window.dashboardData;
  if (!base) return null;
  if (gscReport) return applyGscToDashboard(base);
  return applyLocalPeriodFilter(base);
}

function periodLabelText() {
  if (gscLoading) return "Ładowanie danych GSC…";
  if (gscReport?.period?.label) {
    let text = gscReport.period.label;
    if (dateFilter.compare && gscReport.comparePeriod) {
      text += ` · vs ${gscReport.comparePeriod.label}`;
    }
    return text;
  }
  const d = getDisplayData();
  if (d?.meta?.activePeriod?.label) return d.meta.activePeriod.label;
  return PRESET_LABELS[dateFilter.preset] || "—";
}

function statusLineText() {
  if (gscLoading) return "Ładowanie danych GSC…";
  if (gscReport) return periodLabelText();
  if (gscError) return gscError;
  return `${periodLabelText()} · dane z cache (uruchom npm run proto dla live GSC)`;
}

async function checkApi() {
  try {
    const res = await fetch("/api/health", { cache: "no-store" });
    apiAvailable = res.ok;
  } catch {
    apiAvailable = false;
  }
  return apiAvailable;
}

async function fetchGscReport() {
  if (!apiAvailable) return null;

  gscLoading = true;
  gscError = null;
  updatePeriodUi();

  const params = new URLSearchParams({
    preset: dateFilter.preset,
    compare: dateFilter.compare ? "1" : "0"
  });
  if (dateFilter.preset === "custom") {
    params.set("start", dateFilter.start);
    params.set("end", dateFilter.end);
  }

  try {
    const res = await fetch(`/api/gsc/report?${params}`, { cache: "no-store" });
    const body = await res.json();
    if (!res.ok) throw new Error(body.error || `HTTP ${res.status}`);
    gscReport = body;
    gscError = null;
  } catch (err) {
    gscError = err.message || String(err);
    gscReport = null;
  } finally {
    gscLoading = false;
    updatePeriodUi();
  }
  return gscReport;
}

function renderDateFilterBar() {
  const bar = document.getElementById("date-filter-bar");
  if (!bar) return;

  bar.innerHTML = `
    <div class="date-filter-inner">
      <div class="date-filter-top">
        <div class="filter-row date-presets" role="toolbar" aria-label="Okres danych">
          ${DATE_PRESETS.map(
            ([id, label]) =>
              `<button type="button" class="filter-chip ${dateFilter.preset === id ? "is-active" : ""}" data-date-preset="${id}">${label}</button>`
          ).join("")}
        </div>
        <label class="compare-toggle">
          <input type="checkbox" id="compare-toggle" ${dateFilter.compare ? "checked" : ""} />
          Porównaj z poprzednim okresem
        </label>
      </div>
      <div class="custom-range ${dateFilter.preset === "custom" ? "" : "is-hidden"}" id="custom-range">
        <input type="date" id="date-start" value="${dateFilter.start}" aria-label="Data od" />
        <span class="range-sep">–</span>
        <input type="date" id="date-end" value="${dateFilter.end}" aria-label="Data do" />
        <button type="button" class="secondary-button" id="apply-custom-range">Zastosuj</button>
      </div>
      <p class="period-active-label" id="active-period-label">${statusLineText()}</p>
    </div>
  `;

  bindDateFilterEvents();
}

function updatePeriodUi() {
  const text = statusLineText();
  const label = document.getElementById("active-period-label");
  if (label) label.textContent = text;
}

async function onDateFilterChange() {
  renderDateFilterBar();

  if (!apiAvailable) await checkApi();

  if (apiAvailable) {
    await fetchGscReport();
  } else {
    gscReport = null;
    gscError = null;
    updatePeriodUi();
  }

  if (typeof window.renderView === "function") {
    window.renderView(window.currentView || "overview");
  }
}

function bindDateFilterEvents() {
  document.querySelectorAll("[data-date-preset]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      dateFilter.preset = btn.dataset.datePreset;
      if (dateFilter.preset !== "custom") {
        await onDateFilterChange();
      } else {
        renderDateFilterBar();
      }
    });
  });

  document.getElementById("compare-toggle")?.addEventListener("change", async (e) => {
    dateFilter.compare = e.target.checked;
    await onDateFilterChange();
  });

  document.getElementById("apply-custom-range")?.addEventListener("click", async () => {
    dateFilter.start = document.getElementById("date-start")?.value || "";
    dateFilter.end = document.getElementById("date-end")?.value || "";
    if (!dateFilter.start || !dateFilter.end) return;
    await onDateFilterChange();
  });
}

async function initDateFilters() {
  renderDateFilterBar();
  await checkApi();
  if (apiAvailable) {
    await fetchGscReport();
  } else {
    gscReport = null;
    gscError = null;
    updatePeriodUi();
  }
}

window.getDisplayData = getDisplayData;
window.initDateFilters = initDateFilters;
window.dateFilter = dateFilter;
