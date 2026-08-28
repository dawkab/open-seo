/**
 * Pobiera zakładki z Google Sheets (widok publiczny / link) do data/sheets/,
 * potem buduje data/dashboard.json.
 *
 * Wymaga: sheetId + gid w config.js (udostępnienie: każdy z linkiem → widok).
 * npm run sheets:pull
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "..");
const sheetsDir = path.join(root, "data", "sheets");
const configPath = path.join(root, "config.js");

function loadConfig() {
  const source = fs.readFileSync(configPath, "utf8");
  const match = source.match(/window\.DASHBOARD_CONFIG\s*=\s*(\{[\s\S]*\});?\s*$/m);
  if (!match) throw new Error("Nie udało się odczytać DASHBOARD_CONFIG z config.js");
  // eslint-disable-next-line no-new-func
  return new Function(`return (${match[1]})`)();
}

async function downloadCsv(sheetId, gid, targetFile) {
  const url = `https://docs.google.com/spreadsheets/d/${sheetId}/export?format=csv&gid=${gid}`;
  const res = await fetch(url, { redirect: "follow" });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} dla gid=${gid} (${path.basename(targetFile)})`);
  }
  const text = await res.text();
  if (text.includes("<!DOCTYPE html") || text.includes("<html")) {
    throw new Error(
      `Google zwrócił HTML zamiast CSV dla gid=${gid}. Sprawdź udostępnienie arkusza (link → Widok) i GID.`
    );
  }
  fs.writeFileSync(targetFile, text.replace(/^\uFEFF/, ""), "utf8");
}

async function main() {
  const config = loadConfig();
  if (!config.sheetId) {
    console.error(
      "Brak sheetId w config.js.\n" +
        "1) Zaimportuj CSV z data/sheets/ do nowego Google Sheet\n" +
        "2) Udostępnij linkiem (Widok)\n" +
        "3) Wklej ID i GID zakładek do config.js\n" +
        "Szczegóły: SHEETS.md"
    );
    process.exit(1);
  }

  fs.mkdirSync(sheetsDir, { recursive: true });
  const tabs = config.tabs || {};
  const entries = Object.entries(tabs).filter(([, gid]) => String(gid).trim() !== "");

  if (!entries.length) {
    console.error("Brak GID w config.tabs — uzupełnij gid każdej zakładki.");
    process.exit(1);
  }

  console.log(`Pobieram ${entries.length} zakładek z arkusza ${config.sheetId}…`);
  for (const [name, gid] of entries) {
    const target = path.join(sheetsDir, `${name}.csv`);
    process.stdout.write(`  · ${name} (gid=${gid})… `);
    await downloadCsv(config.sheetId, gid, target);
    console.log("OK");
  }

  const build = spawnSync(process.execPath, [path.join(__dirname, "build-dashboard.mjs")], {
    cwd: root,
    stdio: "inherit"
  });
  if (build.status !== 0) process.exit(build.status || 1);
  console.log("Gotowe. Odśwież panel w przeglądarce.");
}

main().catch((err) => {
  console.error(err.message || err);
  process.exit(1);
});
