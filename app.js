/**
 * SEO Client Dashboard — HTML prototype
 * Dane: data/dashboard.json (budowane z Google Sheets / CSV).
 */
let dashboardData = null;
window.dashboardData = null;

const VIEW_META = {
  overview: { eyebrow: "Panel wyników", hash: "przeglad", title: "Przegląd" },
  conversions: { eyebrow: "Konwersje i leady", hash: "konwersje", title: "Konwersje" },
  seo: { eyebrow: "Widoczność w Google", hash: "wyniki-seo", title: "Wyniki SEO" },
  keywords: { eyebrow: "Monitorowane frazy", hash: "slowa-kluczowe", title: "Słowa kluczowe" },
  progress: { eyebrow: "Poprawa wyników", hash: "postep", title: "Postęp współpracy" },
  work: { eyebrow: "Realizacja współpracy", hash: "prace", title: "Wykonane prace" }
};

const chartRegistry = {};
let keywordFilter = "all";
let currentView = "overview";
window.currentView = currentView;

function periodSubtitle() {
  if (typeof getDisplayData === "function") {
    const p = getDisplayData()?.meta?.activePeriod;
    if (p?.label) return p.label;
  }
  return "wybrany okres";
}

function periodCompareNote() {
  const d = typeof getDisplayData === "function" ? getDisplayData() : null;
  if (d?.meta?.comparePeriod && dateFilter?.compare) {
    return ` vs ${d.meta.comparePeriod.label}`;
  }
  return "";
}

function staticPeriodNote(view) {
  if (view === "progress" || view === "work") {
    return `<p class="page-intro period-static-note">Ten widok pokazuje całą współpracę — filtr dat dotyczy metryk GSC (Przegląd, Wyniki SEO, Słowa kluczowe).</p>`;
  }
  return "";
}

function formatNumber(value) {
  return new Intl.NumberFormat("pl-PL").format(value);
}

function deltaIcon(direction) {
  if (direction === "down") {
    return `<svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M8 3v10M8 13l3.5-3.5M8 13 4.5 9.5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  }
  if (direction === "flat") {
    return `<svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M3 8h10" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>`;
  }
  return `<svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M8 13V3M8 3l3.5 3.5M8 3 4.5 6.5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
}

function checkIcon() {
  return `<svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="m4.5 10.5 3.5 3.5 7.5-8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
}

function arrowIcon() {
  return `<svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M4 10h11M11 5.5 15.5 10 11 14.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
}

function destroyCharts() {
  Object.keys(chartRegistry).forEach((key) => {
    chartRegistry[key]?.destroy?.();
    delete chartRegistry[key];
  });
}

function renderSharedHeader(data) {
  document.getElementById("sidebar-client-name").textContent = data.client.name;
  document.getElementById("client-name").textContent = data.client.name;
  document.getElementById("client-domain").textContent = data.client.domain;
  document.getElementById("report-period").textContent = data.client.periodLabel;
  document.getElementById("cooperation-status").textContent = data.client.status;
}

function kpiCards(items, withStart = false) {
  return items
    .map(
      (kpi) => `
      <article class="card metric-card">
        <div class="metric-label">${kpi.label}</div>
        <div class="metric-row">
          <strong>${kpi.displayValue}</strong>
          <span class="delta ${kpi.direction}">${deltaIcon(kpi.direction)} ${kpi.changeLabel}</span>
        </div>
        <div class="metric-hint">${withStart ? `vs pierwszy miesiąc · ${kpi.startDisplay}` : kpi.hint || ""}</div>
      </article>`
    )
    .join("");
}

function renderOverview(data) {
  const o = data.overview;
  return `
    <section class="metrics-grid" aria-label="Główne wskaźniki">${kpiCards(o.kpis, true)}</section>

    <section class="content-grid two-thirds" aria-label="Efekty i trend">
      <article class="card chart-card">
        <div class="card-header">
          <div>
            <p class="section-kicker">Trend</p>
            <h2>Ruch organiczny i konwersje</h2>
          </div>
          <p class="subtle">${periodSubtitle()}</p>
        </div>
        <div class="chart-wrap"><canvas id="chart-overview" aria-label="Wykres ruchu organicznego i konwersji"></canvas></div>
        <div class="chart-legend" aria-hidden="true">
          <span><i class="swatch traffic"></i> Ruch organiczny</span>
          <span><i class="swatch conversions"></i> Konwersje</span>
        </div>
      </article>
      <article class="card effects-card">
        <p class="section-kicker">Efekty współpracy</p>
        <h2>${o.cooperationEffects.title}</h2>
        <p class="subtle effects-since">${o.cooperationEffects.sinceLabel}</p>
        <div class="effects-list">
          ${o.cooperationEffects.items
            .map(
              (item) => `
            <div class="effect-row">
              <div class="effect-label">${item.label}</div>
              <div class="effect-main">
                <strong>${item.valueLabel}</strong>
                <span class="period-badge">cały okres</span>
              </div>
              <div class="effect-range">${item.detail}</div>
            </div>`
            )
            .join("")}
        </div>
      </article>
    </section>

    <section class="content-grid equal" aria-label="Konwersje">
      <article class="card">
        <div class="card-header"><div><p class="section-kicker">Konwersje</p><h2>Skąd biorą się leady</h2></div></div>
        <div class="breakdown-list">
          ${o.conversionBreakdown
            .map(
              (item, index) => `
            <div class="breakdown-row">
              <div class="breakdown-index">0${index + 1}</div>
              <div class="breakdown-copy"><strong>${item.label}</strong><span>ruch organiczny</span></div>
              <div class="breakdown-value">${formatNumber(item.value)}</div>
            </div>`
            )
            .join("")}
        </div>
      </article>
      <article class="card funnel-card">
        <div class="card-header"><div><p class="section-kicker">Lejek</p><h2>Jak klienci dochodzą do kontaktu</h2></div></div>
        <ol class="funnel-list">
          ${o.conversionFunnel
            .map((step, index) => {
              const previous = index === 0 ? null : o.conversionFunnel[index - 1].value;
              const rate = previous ? `${Math.round((step.value / previous) * 100)}% z poprzedniego kroku` : "punkt startowy";
              return `<li class="funnel-step"><div class="funnel-step-top"><div><strong>${formatNumber(step.value)}</strong><p>${step.label}</p></div><span class="funnel-rate">${rate}</span></div></li>`;
            })
            .join("")}
        </ol>
      </article>
    </section>

    <section class="content-grid two-thirds" aria-label="Podstrony i słowa kluczowe">
      <article class="card">
        <div class="card-header"><div><p class="section-kicker">Najlepsze podstrony</p><h2>Ruch i konwersje z Google</h2></div>
          <button type="button" class="text-button" data-goto="seo">Zobacz wszystkie</button></div>
        <div class="table-wrap"><table class="sortable-table" data-table-id="overview-landing"><thead><tr>
          ${sortableTh("overview-landing", "page", "Podstrona", "string")}
          ${sortableTh("overview-landing", "clicks", "Kliknięcia", "number")}
          ${sortableTh("overview-landing", "changeLabel", "Zmiana", "delta")}
          ${sortableTh("overview-landing", "conversions", "Konwersje", "number")}
        </tr></thead>
          <tbody>${sortRows(o.landingPages, "overview-landing", "clicks", "desc", { page: "string", changeLabel: "delta" })
            .map(
              (row) => `<tr><td>${row.page}</td><td>${formatNumber(row.clicks)}</td><td><span class="delta ${row.direction}" style="padding:0;background:transparent">${row.changeLabel}</span></td><td><strong>${formatNumber(row.conversions)}</strong></td></tr>`
            )
            .join("")}</tbody></table></div>
      </article>
      <article class="card">
        <div class="card-header"><div><p class="section-kicker">Słowa kluczowe</p><h2>Najważniejsze frazy</h2></div>
          <button type="button" class="text-button" data-goto="keywords">Pełna lista</button></div>
        <div class="table-wrap"><table class="sortable-table" data-table-id="overview-keywords"><thead><tr>
          ${sortableTh("overview-keywords", "phrase", "Fraza", "string")}
          ${sortableTh("overview-keywords", "volume", "Wolumen", "number")}
          ${sortableTh("overview-keywords", "start", "Start", "position")}
          ${sortableTh("overview-keywords", "current", "Teraz", "position")}
          ${sortableTh("overview-keywords", "change", "Zmiana", "number")}
        </tr></thead>
          <tbody>${sortRows(o.keywordsPreview, "overview-keywords", "volume", "desc", { phrase: "string", start: "position", current: "position" })
            .map((row) => {
              const direction = row.change > 0 ? "up" : row.change < 0 ? "down" : "flat";
              const changeLabel = row.change > 0 ? `+${row.change}` : String(row.change);
              return `<tr><td>${row.phrase}</td><td>${formatNumber(row.volume)}</td><td>${row.start}</td><td><strong>${row.current}</strong></td><td><span class="delta ${direction}" style="padding:0;background:transparent">${changeLabel}</span></td></tr>`;
            })
            .join("")}</tbody></table></div>
      </article>
    </section>

    <section class="content-grid equal" aria-label="Postęp współpracy i prace">
      <article class="card">
        <div class="card-header"><div><p class="section-kicker">Postęp współpracy</p><h2>${o.cooperationDirections.title}</h2></div></div>
        <p class="subtle directions-intro">${o.cooperationDirections.intro}</p>
        <div class="directions-list">
          ${o.cooperationDirections.items
            .map(
              (item) => `
            <div class="direction-item">
              <div class="direction-item-top">
                <div><strong>${item.label}</strong><p>${item.description}</p></div>
                <span class="status-badge ${item.status}">${item.statusLabel}</span>
              </div>
              <div class="direction-signal">${item.signal}</div>
            </div>`
            )
            .join("")}
        </div>
      </article>
      <article class="card work-card">
        <div class="card-header"><div><p class="section-kicker">${o.workPreview.donePeriodLabel}</p><h2>Wykonane prace</h2></div>
          <button type="button" class="text-button" data-goto="work">Pełny raport</button></div>
        <ul class="work-list">${o.workPreview.done.map((item) => `<li>${checkIcon()}<span>${item}</span></li>`).join("")}</ul>
        <div class="plan-block">
          <p class="section-kicker">${o.workPreview.planPeriodLabel}</p>
          <ul class="plan-list">${o.workPreview.plan.map((item) => `<li>${arrowIcon()}<span>${item}</span></li>`).join("")}</ul>
        </div>
      </article>
    </section>
  `;
}

function renderConversions(data) {
  const c = data.conversions;
  return `
    <section class="metrics-grid">${kpiCards(c.kpis)}</section>
    <section class="content-grid equal">
      <article class="card">
        <div class="card-header"><div><p class="section-kicker">Typy konwersji</p><h2>Konfigurowalne per klient</h2></div></div>
        <div class="breakdown-list">
          ${c.types
            .map(
              (item, index) => `
            <div class="breakdown-row">
              <div class="breakdown-index">0${index + 1}</div>
              <div class="breakdown-copy">
                <strong>${item.label}</strong>
                <span>${item.share} udziału${item.note ? ` · ${item.note}` : ""}</span>
              </div>
              <div class="breakdown-side">
                <div class="breakdown-value">${formatNumber(item.value)}</div>
                <span class="delta ${item.direction}" style="padding:0;background:transparent">${item.changeLabel}</span>
              </div>
            </div>`
            )
            .join("")}
        </div>
      </article>
      <article class="card">
        <div class="card-header"><div><p class="section-kicker">Lejek</p><h2>Od wejścia do kontaktu</h2></div></div>
        <ol class="funnel-list">
          ${c.funnel
            .map((step, index) => {
              const previous = index === 0 ? null : c.funnel[index - 1].value;
              const rate = previous ? `${Math.round((step.value / previous) * 100)}% z poprzedniego kroku` : "punkt startowy";
              return `<li class="funnel-step"><div class="funnel-step-top"><div><strong>${formatNumber(step.value)}</strong><p>${step.label}</p></div><span class="funnel-rate">${rate}</span></div></li>`;
            })
            .join("")}
        </ol>
      </article>
    </section>
    <section class="content-grid two-thirds">
      <article class="card chart-card">
        <div class="card-header"><div><p class="section-kicker">Trend</p><h2>Konwersje w czasie</h2></div><p class="subtle">${periodSubtitle()} · arkusz</p></div>
        <div class="chart-wrap"><canvas id="chart-conversions"></canvas></div>
        <div class="chart-legend" aria-hidden="true">
          <span><i class="swatch traffic"></i> Konwersje</span>
          <span><i class="swatch conversions"></i> Współczynnik konwersji</span>
        </div>
      </article>
      <article class="card">
        <div class="card-header"><div><p class="section-kicker">Strony</p><h2>Najlepsze źródła konwersji</h2></div></div>
        <div class="table-wrap"><table class="sortable-table" data-table-id="conversions-pages"><thead><tr>
          ${sortableTh("conversions-pages", "page", "Podstrona", "string")}
          ${sortableTh("conversions-pages", "conversions", "Konwersje", "number")}
          ${sortableTh("conversions-pages", "changeLabel", "Zmiana", "delta")}
          ${sortableTh("conversions-pages", "rate", "CR", "percent")}
        </tr></thead>
          <tbody>${sortRows(c.topPages, "conversions-pages", "conversions", "desc", { page: "string", changeLabel: "delta", rate: "percent" })
            .map(
              (row) => `<tr><td>${row.page}</td><td><strong>${formatNumber(row.conversions)}</strong></td><td><span class="delta ${row.direction}" style="padding:0;background:transparent">${row.changeLabel}</span></td><td>${row.rate}</td></tr>`
            )
            .join("")}</tbody></table></div>
      </article>
    </section>
  `;
}

function renderSeo(data) {
  const s = data.seo;
  return `
    <section class="metrics-grid">${kpiCards(s.kpis)}</section>
    <section class="content-grid">
      <article class="card chart-card">
        <div class="card-header"><div><p class="section-kicker">Trend GSC</p><h2>Kliknięcia i wyświetlenia</h2></div><p class="subtle">${periodSubtitle()}${periodCompareNote()}</p></div>
        <div class="chart-wrap"><canvas id="chart-seo"></canvas></div>
        <div class="chart-legend" aria-hidden="true">
          <span><i class="swatch traffic"></i> Kliknięcia</span>
          <span><i class="swatch conversions"></i> Wyświetlenia / 10</span>
        </div>
      </article>
    </section>
    <section class="content-grid">
      <article class="card">
        <div class="card-header"><div><p class="section-kicker">Podstrony</p><h2>Najlepsze strony w Google</h2></div></div>
        <div class="table-wrap"><table class="sortable-table keywords-table" data-table-id="seo-pages"><thead><tr>
          ${sortableTh("seo-pages", "page", "Podstrona", "string")}
          ${sortableTh("seo-pages", "clicks", "Kliknięcia", "number")}
          ${sortableTh("seo-pages", "impressions", "Wyświetlenia", "number")}
          ${sortableTh("seo-pages", "ctr", "CTR", "percent")}
          ${sortableTh("seo-pages", "position", "Pozycja", "position")}
          ${sortableTh("seo-pages", "changeLabel", "Zmiana", "delta")}
        </tr></thead>
          <tbody>${sortRows(s.topPages, "seo-pages", "clicks", "desc", { page: "string", ctr: "percent", position: "position", changeLabel: "delta" })
            .map(
              (row) => `<tr><td>${row.page}</td><td>${formatNumber(row.clicks)}</td><td>${formatNumber(row.impressions)}</td><td>${row.ctr}</td><td>${row.position}</td><td><span class="delta ${row.direction}" style="padding:0;background:transparent">${row.changeLabel || "—"}</span></td></tr>`
            )
            .join("")}</tbody></table></div>
      </article>
    </section>
    <section class="content-grid equal">
      <article class="card">
        <div class="card-header"><div><p class="section-kicker">Wzrosty</p><h2>Największe poprawy</h2></div></div>
        <div class="change-list">
          ${s.gains
            .map(
              (item) => `
            <div class="change-item up">
              <div><strong>${item.page}</strong><span>${item.metric} · ${item.detail}</span></div>
              <span class="delta up">${deltaIcon("up")} ${item.changeLabel}</span>
            </div>`
            )
            .join("")}
        </div>
      </article>
      <article class="card">
        <div class="card-header"><div><p class="section-kicker">Spadki</p><h2>Wymagają uwagi</h2></div></div>
        <div class="change-list">
          ${s.losses
            .map(
              (item) => `
            <div class="change-item down">
              <div><strong>${item.page}</strong><span>${item.metric} · ${item.detail}</span></div>
              <span class="delta down">${deltaIcon("down")} ${item.changeLabel}</span>
            </div>`
            )
            .join("")}
        </div>
      </article>
    </section>
  `;
}

function filterKeywords(items, filter) {
  if (filter === "top3") return items.filter((i) => i.current <= 3);
  if (filter === "top10") return items.filter((i) => i.current <= 10);
  if (filter === "11-20") return items.filter((i) => i.current >= 11 && i.current <= 20);
  if (filter === "up") return items.filter((i) => i.change > 0);
  if (filter === "down") return items.filter((i) => i.change < 0);
  return items;
}

function renderKeywords(data) {
  const k = data.keywords;
  const filtered = filterKeywords(k.items, keywordFilter);
  const sorted = sortRows(filtered, "keywords-main", "current", "asc", {
    phrase: "string",
    volume: "number",
    start: "position",
    current: "position",
    target: "position",
    change: "number",
    url: "string"
  });
  const filters = [
    ["all", "Wszystkie"],
    ["top3", "TOP 3"],
    ["top10", "TOP 10"],
    ["11-20", "11–20"],
    ["up", "Wzrosty"],
    ["down", "Spadki"]
  ];

  return `
    <section class="metrics-grid">${kpiCards(k.summary.map((s) => ({ ...s, hint: "vs start współpracy" })))}</section>
    <section class="content-grid">
      <article class="card">
        <div class="card-header">
          <div><p class="section-kicker">Ranking</p><h2>Monitorowane słowa kluczowe</h2></div>
          <p class="subtle">${filtered.length} z ${k.items.length} fraz</p>
        </div>
        <div class="filter-row" role="toolbar" aria-label="Filtry fraz">
          ${filters
            .map(
              ([id, label]) =>
                `<button type="button" class="filter-chip ${keywordFilter === id ? "is-active" : ""}" data-keyword-filter="${id}">${label}</button>`
            )
            .join("")}
        </div>
        <div class="table-wrap"><table class="sortable-table keywords-table" data-table-id="keywords-main"><thead><tr>
          ${sortableTh("keywords-main", "phrase", "Fraza", "string")}
          ${sortableTh("keywords-main", "volume", "Wyszukiwania", "number")}
          ${sortableTh("keywords-main", "start", "Start", "position")}
          ${sortableTh("keywords-main", "current", "Teraz", "position")}
          ${sortableTh("keywords-main", "target", "Cel", "position")}
          ${sortableTh("keywords-main", "change", "Zmiana", "number")}
          ${sortableTh("keywords-main", "url", "Landing", "string")}
        </tr></thead>
          <tbody>${
            sorted.length
              ? sorted
                  .map((row) => {
                    const direction = row.change > 0 ? "up" : row.change < 0 ? "down" : "flat";
                    const changeLabel = row.change > 0 ? `+${row.change}` : String(row.change);
                    return `<tr>
                      <td>${row.phrase}</td>
                      <td>${formatNumber(row.volume)}</td>
                      <td>${row.start}</td>
                      <td><strong>${row.current}</strong></td>
                      <td>${row.target}</td>
                      <td><span class="delta ${direction}" style="padding:0;background:transparent">${changeLabel}</span></td>
                      <td>${row.url}</td>
                    </tr>`;
                  })
                  .join("")
              : `<tr><td colspan="7">Brak fraz dla wybranego filtra.</td></tr>`
          }</tbody></table></div>
        <p class="subtle table-note">Kolumna „Cel” to kierunek pracy nad frazą, nie gwarancja pozycji.</p>
      </article>
    </section>
  `;
}

function renderProgress(data) {
  const p = data.progress;

  return `
    ${staticPeriodNote("progress")}
    <p class="page-intro">${p.intro}</p>
    <section class="content-grid">
      <article class="card">
        <div class="card-header">
          <div>
            <p class="section-kicker">Poprawa od startu</p>
            <h2>O ile poszło nam lepiej</h2>
          </div>
          <p class="subtle">${p.sinceLabel}</p>
        </div>
        <div class="improvements-grid">
          ${p.improvements
            .map(
              (item) => `
            <div class="improvement-card">
              <div class="improvement-label">${item.label}</div>
              <div class="improvement-main">
                <strong>${item.currentDisplay}</strong>
                <span class="delta ${item.direction}">${deltaIcon(item.direction)} ${item.changeLabel}</span>
              </div>
              <div class="improvement-range">${item.startDisplay} → ${item.currentDisplay}</div>
              <div class="improvement-detail">${item.detail}</div>
            </div>`
            )
            .join("")}
        </div>
      </article>
    </section>
    <section class="content-grid">
      <article class="card">
        <div class="card-header"><div><p class="section-kicker">Kierunki</p><h2>Na czym skupiamy współpracę</h2></div></div>
        <div class="directions-list">
          ${p.directions
            .map(
              (item) => `
            <div class="direction-item">
              <div class="direction-item-top">
                <div>
                  <strong>${item.label}</strong>
                  <p>${item.description}</p>
                </div>
                <span class="status-badge ${item.status}">${item.statusLabel}</span>
              </div>
              <div class="direction-signal">${item.signal}</div>
            </div>`
            )
            .join("")}
        </div>
      </article>
    </section>
  `;
}

function workStatusLabel(status) {
  if (status === "done") return ["done", "Wykonane"];
  if (status === "in_progress") return ["progress", "W toku"];
  return ["stable", "Zaplanowane"];
}

function renderWorkItems(items) {
  return items
    .map((item) => {
      const [cls, label] = workStatusLabel(item.status);
      return `<div class="work-item">
        <div class="work-item-top">
          <strong>${item.title}</strong>
          <span class="status-badge ${cls}">${label}</span>
        </div>
        <p>${item.detail}</p>
      </div>`;
    })
    .join("");
}

function renderWork(data) {
  const w = data.work;
  return `
    ${staticPeriodNote("work")}
    <section class="content-grid two-thirds">
      <article class="card">
        <div class="card-header"><div><p class="section-kicker">Bieżący miesiąc</p><h2>${w.currentMonth.label}</h2></div></div>
        <p class="subtle month-summary">${w.currentMonth.summary}</p>
        <div class="work-items">${renderWorkItems(w.currentMonth.items)}</div>
      </article>
      <article class="card">
        <div class="card-header"><div><p class="section-kicker">Dalej</p><h2>${w.nextMonth.label}</h2></div></div>
        <div class="work-items">${renderWorkItems(w.nextMonth.items)}</div>
      </article>
    </section>
    <section class="content-grid">
      <article class="card">
        <div class="card-header"><div><p class="section-kicker">Historia</p><h2>Poprzednie okresy</h2></div></div>
        ${w.history
          .map(
            (month) => `
          <div class="history-block">
            <h3>${month.label}</h3>
            <p class="subtle">${month.summary}</p>
            <div class="work-items">${renderWorkItems(month.items)}</div>
          </div>`
          )
          .join("")}
      </article>
    </section>
  `;
}

function mountCharts(view, data) {
  if (typeof Chart === "undefined") return;

  if (view === "overview") {
    const canvas = document.getElementById("chart-overview");
    if (!canvas) return;
    chartRegistry.overview = new Chart(canvas, {
      type: "line",
      data: {
        labels: data.overview.monthlyTrend.map((r) => r.month),
        datasets: [
          {
            label: "Ruch organiczny",
            data: data.overview.monthlyTrend.map((r) => r.traffic),
            borderColor: "#5b50d6",
            backgroundColor: "rgba(91, 80, 214, 0.10)",
            fill: true,
            tension: 0.35,
            pointRadius: 3.5,
            pointBackgroundColor: "#fff",
            pointBorderColor: "#5b50d6",
            pointBorderWidth: 2,
            yAxisID: "y"
          },
          {
            label: "Konwersje",
            data: data.overview.monthlyTrend.map((r) => r.conversions),
            borderColor: "#20c4c6",
            backgroundColor: "transparent",
            fill: false,
            tension: 0.35,
            borderWidth: 2.5,
            pointRadius: 3.5,
            pointBackgroundColor: "#fff",
            pointBorderColor: "#20c4c6",
            pointBorderWidth: 2,
            yAxisID: "y1"
          }
        ]
      },
      options: chartOptionsDual()
    });
  }

  if (view === "conversions") {
    const canvas = document.getElementById("chart-conversions");
    if (!canvas) return;
    chartRegistry.conversions = new Chart(canvas, {
      type: "line",
      data: {
        labels: data.conversions.trend.map((r) => r.month),
        datasets: [
          {
            label: "Konwersje",
            data: data.conversions.trend.map((r) => r.conversions),
            borderColor: "#5b50d6",
            backgroundColor: "rgba(91, 80, 214, 0.10)",
            fill: true,
            tension: 0.35,
            yAxisID: "y"
          },
          {
            label: "Współczynnik konwersji",
            data: data.conversions.trend.map((r) => r.rate),
            borderColor: "#20c4c6",
            backgroundColor: "transparent",
            fill: false,
            tension: 0.35,
            yAxisID: "y1"
          }
        ]
      },
      options: chartOptionsDual()
    });
  }

  if (view === "seo") {
    const canvas = document.getElementById("chart-seo");
    if (!canvas) return;
    chartRegistry.seo = new Chart(canvas, {
      type: "line",
      data: {
        labels: data.seo.trend.map((r) => r.month),
        datasets: [
          {
            label: "Kliknięcia",
            data: data.seo.trend.map((r) => r.clicks),
            borderColor: "#5b50d6",
            backgroundColor: "rgba(91, 80, 214, 0.10)",
            fill: true,
            tension: 0.35,
            yAxisID: "y"
          },
          {
            label: "Wyświetlenia / 10",
            data: data.seo.trend.map((r) => Math.round(r.impressions / 10)),
            borderColor: "#20c4c6",
            backgroundColor: "transparent",
            fill: false,
            tension: 0.35,
            yAxisID: "y1"
          }
        ]
      },
      options: chartOptionsDual()
    });
  }
}

function chartOptionsDual() {
  return {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: "index", intersect: false },
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: "#262631",
        titleFont: { family: "Plus Jakarta Sans", size: 12 },
        bodyFont: { family: "Plus Jakarta Sans", size: 12 },
        padding: 10,
        callbacks: {
          label(context) {
            return ` ${context.dataset.label}: ${formatNumber(context.parsed.y)}`;
          }
        }
      }
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { color: "#8a8d96", font: { family: "Plus Jakarta Sans", size: 11 } },
        border: { display: false }
      },
      y: {
        position: "left",
        grid: { color: "#eceef3" },
        ticks: { color: "#8a8d96", font: { family: "Plus Jakarta Sans", size: 11 } },
        border: { display: false }
      },
      y1: {
        position: "right",
        grid: { drawOnChartArea: false },
        ticks: { color: "#8a8d96", font: { family: "Plus Jakarta Sans", size: 11 } },
        border: { display: false }
      }
    }
  };
}

function setActiveNav(view) {
  document.querySelectorAll(".nav-item").forEach((item) => {
    const active = item.dataset.view === view;
    item.classList.toggle("is-active", active);
    if (active) item.setAttribute("aria-current", "page");
    else item.removeAttribute("aria-current");
  });
}

function renderView(view) {
  currentView = view;
  window.currentView = view;
  const data = typeof getDisplayData === "function" ? getDisplayData() : dashboardData;
  if (!data) return;

  const root = document.getElementById("view-root");
  const meta = VIEW_META[view] || VIEW_META.overview;

  document.getElementById("page-eyebrow").textContent = meta.eyebrow;
  document.title = `Panel SEO klienta — ${meta.title}`;
  destroyCharts();

  if (view === "overview") root.innerHTML = renderOverview(data);
  else if (view === "conversions") root.innerHTML = renderConversions(data);
  else if (view === "seo") root.innerHTML = renderSeo(data);
  else if (view === "keywords") root.innerHTML = renderKeywords(data);
  else if (view === "progress") root.innerHTML = renderProgress(data);
  else if (view === "work") root.innerHTML = renderWork(data);
  else root.innerHTML = renderOverview(data);

  setActiveNav(view);
  mountCharts(view, data);
  bindViewEvents();
  updateDataSourceBadge(data);

  const periodEl = document.getElementById("report-period");
  if (periodEl && data?.meta?.activePeriod?.label) {
    periodEl.textContent = data.meta.activePeriod.label;
  }

  const hash = VIEW_META[view]?.hash || "przeglad";
  if (location.hash.replace("#", "") !== hash) {
    history.replaceState(null, "", `#${hash}`);
  }
}

function bindViewEvents() {
  document.querySelectorAll("[data-goto]").forEach((btn) => {
    btn.addEventListener("click", () => renderView(btn.dataset.goto));
  });

  document.querySelectorAll("[data-keyword-filter]").forEach((btn) => {
    btn.addEventListener("click", () => {
      keywordFilter = btn.dataset.keywordFilter;
      renderView("keywords");
    });
  });

  if (typeof bindTableSortEvents === "function") bindTableSortEvents();
}

function viewFromHash() {
  const hash = location.hash.replace("#", "");
  const entry = Object.entries(VIEW_META).find(([, meta]) => meta.hash === hash);
  return entry ? entry[0] : "overview";
}

function updateDataSourceBadge(data) {
  const el = document.getElementById("data-source-badge");
  if (!el) return;
  if (data?.meta?.periodSource === "gsc") {
    el.textContent = "Live GSC";
    return;
  }
  const built = data?.meta?.builtAt ? new Date(data.meta.builtAt) : null;
  const gsc = data?.meta?.gsc?.syncedAt ? new Date(data.meta.gsc.syncedAt) : null;
  const whenBuilt = built && !Number.isNaN(built.getTime()) ? built.toLocaleString("pl-PL") : "—";
  const whenGsc = gsc && !Number.isNaN(gsc.getTime()) ? gsc.toLocaleString("pl-PL") : null;
  el.textContent = whenGsc
    ? `Arkusz ${whenBuilt} · GSC ${whenGsc}`
    : `Dane z arkusza · sync ${whenBuilt}`;
}

async function loadDashboardData() {
  const res = await fetch(`./data/dashboard.json?v=${Date.now()}`, { cache: "no-store" });
  if (!res.ok) {
    throw new Error(`Nie udało się wczytać data/dashboard.json (${res.status})`);
  }
  return res.json();
}

async function initDashboard() {
  const root = document.getElementById("view-root");
  root.innerHTML = `<p class="page-intro">Ładowanie danych z arkusza…</p>`;

  try {
    dashboardData = await loadDashboardData();
    window.dashboardData = dashboardData;
  } catch (err) {
    root.innerHTML = `<div class="card" style="padding:20px">
      <h2>Brak danych</h2>
      <p class="subtle" style="margin-top:8px">${err.message || err}</p>
      <p class="subtle" style="margin-top:8px">Uruchom <code>npm run sheets:seed</code> oraz <code>npm run sheets:build</code>, potem odśwież stronę. Szczegóły w <code>SHEETS.md</code>.</p>
    </div>`;
    return;
  }

  renderSharedHeader(dashboardData);
  updateDataSourceBadge(dashboardData);

  document.querySelectorAll(".nav-item").forEach((item) => {
    item.addEventListener("click", (event) => {
      event.preventDefault();
      renderView(item.dataset.view);
    });
  });

  window.addEventListener("hashchange", () => renderView(viewFromHash()));
  window.renderView = renderView;
  await initDateFilters();
  renderView(viewFromHash());
}

document.addEventListener("DOMContentLoaded", initDashboard);
