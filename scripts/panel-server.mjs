/**
 * Lokalny serwer panelu + API GSC (filtry dat).
 * npm run proto
 */
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildGscReport } from "./gsc-api.mjs";
import { loadEnv } from "./gsc-lib.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "..");
const PORT = Number(process.env.PORT || 3456);

loadEnv();

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon"
};

function sendJson(res, status, body) {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" });
  res.end(JSON.stringify(body));
}

function serveStatic(req, res) {
  const urlPath = decodeURIComponent(req.url.split("?")[0]);
  let filePath = path.join(root, urlPath === "/" ? "index.html" : urlPath.replace(/^\//, ""));

  if (!filePath.startsWith(root)) {
    res.writeHead(403);
    res.end();
    return;
  }

  if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
    filePath = path.join(filePath, "index.html");
  }

  if (!fs.existsSync(filePath) || !fs.statSync(filePath).isFile()) {
    res.writeHead(404);
    res.end("Not found");
    return;
  }

  const ext = path.extname(filePath);
  res.writeHead(200, { "Content-Type": MIME[ext] || "application/octet-stream", "Cache-Control": "no-cache" });
  fs.createReadStream(filePath).pipe(res);
}

async function handleGscReport(req, res, searchParams) {
  const siteUrl = process.env.GSC_SITE_URL;
  if (!siteUrl) {
    sendJson(res, 503, { error: "Brak GSC_SITE_URL w .env" });
    return;
  }

  const preset = searchParams.get("preset") || "28d";
  const start = searchParams.get("start") || "";
  const end = searchParams.get("end") || "";
  const compare = searchParams.get("compare") !== "0";

  try {
    const report = await buildGscReport(siteUrl, { preset, start, end, compare });
    sendJson(res, 200, report);
  } catch (err) {
    sendJson(res, 500, { error: err.message || String(err) });
  }
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, `http://127.0.0.1:${PORT}`);
    if (url.pathname === "/api/gsc/report") {
      await handleGscReport(req, res, url.searchParams);
      return;
    }
    if (url.pathname === "/api/health") {
      sendJson(res, 200, { ok: true, gsc: !!process.env.GSC_SITE_URL });
      return;
    }
    serveStatic(req, res);
  } catch (err) {
    sendJson(res, 500, { error: err.message || String(err) });
  }
});

server.listen(PORT, () => {
  console.log(`Panel: http://localhost:${PORT}`);
  console.log(`API GSC: /api/gsc/report?preset=28d&compare=1`);
});
