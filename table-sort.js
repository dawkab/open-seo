/**
 * Sortowanie kolumn w tabelach dashboardu.
 */
const tableSortState = {};

function parseSortNumber(value) {
  if (value == null || value === "") return null;
  if (typeof value === "number") return value;
  const s = String(value)
    .replace(/\s/g, "")
    .replace(",", ".")
    .replace("%", "")
    .replace("+", "")
    .replace("pp", "");
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
}

function compareValues(a, b, type, dir) {
  if (type === "string") {
    const cmp = String(a ?? "").localeCompare(String(b ?? ""), "pl");
    return dir === "asc" ? cmp : -cmp;
  }

  const na = parseSortNumber(a);
  const nb = parseSortNumber(b);
  if (na == null && nb == null) return 0;
  if (na == null) return 1;
  if (nb == null) return -1;
  return dir === "asc" ? na - nb : nb - na;
}

function getTableSort(tableId, defaultKey, defaultDir = "desc") {
  return tableSortState[tableId] || { key: defaultKey, dir: defaultDir };
}

function sortRows(rows, tableId, defaultKey, defaultDir = "desc", typeMap = {}) {
  if (!rows?.length) return rows;
  const { key, dir } = getTableSort(tableId, defaultKey, defaultDir);
  const type = typeMap[key] || "number";
  return [...rows].sort((a, b) => compareValues(a[key], b[key], type, dir));
}

function sortableTh(tableId, key, label, type = "number") {
  const state = tableSortState[tableId];
  const isActive = state?.key === key;
  const dir = isActive ? state.dir : defaultDirForType(type);
  const icon = !isActive ? "↕" : dir === "asc" ? "↑" : "↓";
  const aria = !isActive ? "none" : dir === "asc" ? "ascending" : "descending";
  return `<th scope="col" class="sortable-th ${isActive ? "is-sorted" : ""}" data-sort-table="${tableId}" data-sort-key="${key}" data-sort-type="${type}" aria-sort="${aria}"><button type="button" class="sortable-btn">${label}<span class="sort-icon" aria-hidden="true">${icon}</span></button></th>`;
}

function defaultDirForType(type) {
  if (type === "string") return "asc";
  if (type === "position") return "asc";
  return "desc";
}

function bindTableSortEvents() {
  document.querySelectorAll("[data-sort-table]").forEach((el) => {
    el.addEventListener("click", (event) => {
      event.preventDefault();
      const tableId = el.dataset.sortTable;
      const key = el.dataset.sortKey;
      const type = el.dataset.sortType || "number";
      const cur = tableSortState[tableId];
      if (cur?.key === key) {
        tableSortState[tableId] = { key, dir: cur.dir === "asc" ? "desc" : "asc" };
      } else {
        tableSortState[tableId] = { key, dir: defaultDirForType(type) };
      }
      if (typeof window.renderView === "function") {
        window.renderView(window.currentView || "overview");
      }
    });
  });
}

window.sortRows = sortRows;
window.sortableTh = sortableTh;
window.bindTableSortEvents = bindTableSortEvents;
