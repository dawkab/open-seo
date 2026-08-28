/**
 * Logowanie Google Search Console — otwiera przeglądarkę, token zapisuje automatycznie.
 * npm run gsc:auth
 *
 * Jeśli klient OAuth to typ „Aplikacja internetowa”, w Google Cloud dodaj redirect:
 *   http://127.0.0.1:3457/oauth2callback
 */
import fs from "node:fs";
import http from "node:http";
import { exec } from "node:child_process";
import { google } from "googleapis";
import { credPath, loadEnv, tokenPath } from "./gsc-lib.mjs";

loadEnv();

const SCOPES = ["https://www.googleapis.com/auth/webmasters.readonly"];
const PORT = 3457;
const REDIRECT_URI = `http://127.0.0.1:${PORT}/oauth2callback`;

if (!fs.existsSync(credPath)) {
  console.error(`\nBrak pliku: credentials/gsc-oauth.json\n`);
  process.exit(1);
}

const keys = JSON.parse(fs.readFileSync(credPath, "utf8"));
const cfg = keys.installed || keys.web;
const oauth2 = new google.auth.OAuth2(cfg.client_id, cfg.client_secret, REDIRECT_URI);

const authUrl = oauth2.generateAuthUrl({
  access_type: "offline",
  prompt: "consent",
  scope: SCOPES
});

function openBrowser(url) {
  exec(`start "" "${url}"`, { shell: true });
}

await new Promise((resolve, reject) => {
  const server = http.createServer(async (req, res) => {
    if (!req.url?.startsWith("/oauth2callback")) {
      res.writeHead(404);
      res.end();
      return;
    }

    const url = new URL(req.url, REDIRECT_URI);
    const err = url.searchParams.get("error");
    const code = url.searchParams.get("code");

    if (err || !code) {
      res.writeHead(400, { "Content-Type": "text/html; charset=utf-8" });
      res.end(`<h2>Błąd autoryzacji</h2><p>${err || "Brak kodu"}</p>`);
      server.close();
      reject(new Error(err || "Brak kodu OAuth"));
      return;
    }

    try {
      const { tokens } = await oauth2.getToken(code);
      fs.writeFileSync(tokenPath, JSON.stringify(tokens, null, 2), "utf8");
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
      res.end("<h2>OK — możesz zamknąć tę kartę.</h2><p>Wróć do terminala.</p>");
      server.close();
      resolve();
    } catch (e) {
      res.writeHead(500, { "Content-Type": "text/html; charset=utf-8" });
      res.end(`<h2>Błąd</h2><p>${e.message}</p>`);
      server.close();
      reject(e);
    }
  });

  server.listen(PORT, "127.0.0.1", () => {
    console.log("\nOtwieram przeglądarkę — zaloguj konto z dostępem do GSC Dopplera.\n");
    console.log("Jeśli przeglądarka się nie otworzy, wklej ten link:\n");
    console.log(authUrl);
    console.log("\n(Oczekuję na zgodę…)\n");
    openBrowser(authUrl);
  });

  server.on("error", reject);
});

console.log(`Zapisano token → ${tokenPath}`);
console.log("Uruchamiam sync GSC…\n");
