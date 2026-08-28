/**
 * Składa wszystkie CSV z data/sheets/ w jeden plik Excel (wiele zakładek).
 * npm run sheets:xlsx
 *
 * Import w Google Sheets: Plik → Importuj → Prześlij → ten .xlsx
 * (Zamień arkusz / Utwórz nowy arkusz kalkulacyjny)
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import XLSX from "xlsx";
import { parseCsv } from "./csv.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const sheetsDir = path.join(__dirname, "..", "data", "sheets");
const outFile = path.join(__dirname, "..", "data", "SEO-Panel-Doppler-Instytut.xlsx");

const TAB_ORDER = [
  "client",
  "copy",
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
  "seo_movers"
];

const wb = XLSX.utils.book_new();

for (const name of TAB_ORDER) {
  const file = path.join(sheetsDir, `${name}.csv`);
  if (!fs.existsSync(file)) {
    console.warn(`pomijam brakujący: ${name}.csv`);
    continue;
  }
  const rows = parseCsv(fs.readFileSync(file, "utf8"));
  const ws = XLSX.utils.json_to_sheet(rows.length ? rows : [{}]);
  XLSX.utils.book_append_sheet(wb, ws, name.slice(0, 31));
  console.log(`+ ${name} (${rows.length} wierszy)`);
}

XLSX.writeFile(wb, outFile);
console.log(`\nOK → ${outFile}`);
console.log("W Google Sheets: Plik → Importuj → Prześlij → wybierz ten plik.");
