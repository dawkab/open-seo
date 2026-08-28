/**
 * Wspólne: env, auth, formatowanie, zapis CSV.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { google } from "googleapis";
import { toCsv } from "./csv.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const rootDir = path.join(__dirname, "..");
export const sheetsDir = path.join(rootDir, "data", "sheets");
export const credPath = path.join(rootDir, "credentials", "gsc-oauth.json");
export const tokenPath = path.join(rootDir, ".gsc-token.json");
export const metaPath = path.join(rootDir, "data", "gsc-meta.json");

export const PL_MONTHS = ["Sty", "Lut", "Mar", "Kwi", "Maj", "Cze", "Lip", "Sie", "Wrz", "Paź", "Lis", "Gru"];

export function loadEnv() {
  const envFile = path.join(rootDir, ".env");
  if (!fs.existsSync(envFile)) return;
  for (const line of fs.readFileSync(envFile, "utf8").split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    let val = trimmed.slice(eq + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    process.env[key] = val;
  }
}

export function requireEnv(name) {
  const val = process.env[name];
  if (!val) throw new Error(`Brak ${name} w pliku .env (skopiuj z .env.example)`);
  return val;
}

export function formatIntPl(n) {
  return new Intl.NumberFormat("pl-PL", { maximumFractionDigits: 0 }).format(Math.round(n));
}

export function formatDecimalPl(n, digits = 1) {
  return new Intl.NumberFormat("pl-PL", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits
  }).format(n);
}

export function formatPercentPl(ratio) {
  return `${formatDecimalPl(ratio * 100, 1)}%`;
}

export function deltaMeta(current, previous, { lowerIsBetter = false, percent = false, suffix = "" } = {}) {
  const diff = current - previous;
  if (Math.abs(diff) < 0.0001) {
    return { changeLabel: "0", direction: "flat" };
  }
  const improved = lowerIsBetter ? diff < 0 : diff > 0;
  const direction = improved ? "up" : "down";
  if (percent && previous !== 0) {
    const pct = ((current - previous) / Math.abs(previous)) * 100;
    const sign = pct > 0 ? "+" : "";
    return { changeLabel: `${sign}${formatDecimalPl(pct, 0)}%`, direction };
  }
  const sign = diff > 0 ? "+" : "";
  const label = suffix === "pp" ? `${sign}${formatDecimalPl(diff, 1)} pp` : `${sign}${formatDecimalPl(diff, 1)}`;
  return { changeLabel: label, direction };
}

export function toIsoDate(d) {
  return d.toISOString().slice(0, 10);
}

export function daysAgo(n) {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() - n);
  return d;
}

export function monthKey(dateStr) {
  const d = new Date(`${dateStr}T00:00:00Z`);
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
}

export function monthLabel(dateStr) {
  const d = new Date(`${dateStr}T00:00:00Z`);
  return PL_MONTHS[d.getUTCMonth()];
}

export function pathOnly(pageUrl) {
  try {
    const u = new URL(pageUrl);
    const p = u.pathname || "/";
    return p.endsWith("/") && p.length > 1 ? p.slice(0, -1) : p;
  } catch {
    return pageUrl.startsWith("/") ? pageUrl : `/${pageUrl}`;
  }
}

export function positionBucket(pos) {
  if (pos <= 3) return "top3";
  if (pos <= 10) return "top10";
  if (pos <= 20) return "11-20";
  return "other";
}

export async function getAuthClient() {
  if (!fs.existsSync(credPath)) {
    throw new Error(
      `Brak ${credPath}\n` +
        "Pobierz OAuth JSON z Google Cloud (Desktop app) i zapisz jako credentials/gsc-oauth.json\n" +
        "Instrukcja: GSC.md"
    );
  }
  const keys = JSON.parse(fs.readFileSync(credPath, "utf8"));
  const cfg = keys.installed || keys.web;
  if (!cfg) throw new Error("Nieprawidłowy format credentials/gsc-oauth.json");

  const oauth2 = new google.auth.OAuth2(cfg.client_id, cfg.client_secret, "urn:ietf:wg:oauth:2.0:oob");
  if (fs.existsSync(tokenPath)) {
    oauth2.setCredentials(JSON.parse(fs.readFileSync(tokenPath, "utf8")));
  } else {
    throw new Error("Brak tokenu. Uruchom: npm run gsc:auth");
  }
  return oauth2;
}

export function getSearchConsole(auth) {
  return google.searchconsole({ version: "v1", auth });
}

export async function querySearchAnalytics(webmasters, siteUrl, body) {
  const res = await webmasters.searchanalytics.query({
    siteUrl,
    requestBody: body
  });
  return res.data.rows || [];
}

export function aggregateTotals(rows) {
  let clicks = 0;
  let impressions = 0;
  let weightedPos = 0;
  for (const row of rows) {
    clicks += row.clicks || 0;
    impressions += row.impressions || 0;
    weightedPos += (row.position || 0) * (row.impressions || 0);
  }
  const ctr = impressions ? clicks / impressions : 0;
  const position = impressions ? weightedPos / impressions : 0;
  return { clicks, impressions, ctr, position };
}

export function writeCsvTab(name, headers, rows) {
  fs.mkdirSync(sheetsDir, { recursive: true });
  fs.writeFileSync(path.join(sheetsDir, `${name}.csv`), toCsv(headers, rows), "utf8");
}

export function readCsvTab(name, parseCsv) {
  const file = path.join(sheetsDir, `${name}.csv`);
  if (!fs.existsSync(file)) return [];
  return parseCsv(fs.readFileSync(file, "utf8"));
}

export function writeGscMeta(extra = {}) {
  fs.mkdirSync(path.dirname(metaPath), { recursive: true });
  fs.writeFileSync(
    metaPath,
    JSON.stringify({ syncedAt: new Date().toISOString(), ...extra }, null, 2),
    "utf8"
  );
}
