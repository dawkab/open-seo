# PROGRESS — prototyp UI panelu SEO

Data: 27 sierpnia 2026

## Co zostało ukończone

Kompletny prototyp SPA (HTML/CSS/JS) + warstwa Google Sheets (CSV → JSON):

1. **Przegląd** — zaakceptowany wizualnie
2. **Konwersje / Wyniki SEO / Słowa kluczowe / Postęp / Prace** — działające widoki
3. **Źródło danych:** `data/sheets/*.csv` → `npm run sheets:build` → `data/dashboard.json` → panel
4. **Sync z Google:** `npm run sheets:pull` (po uzupełnieniu `sheetId` + GID w `config.js`)

## Pliki danych

- `data/sheets/` — zakładki arkusza (edytowalne lokalnie lub z Google)
- `data/dashboard.json` — skompilowany model pod UI
- `config.js` — ID arkusza i GID zakładek
- `SHEETS.md` — instrukcja podpięcia
- `scripts/seed-sheets.mjs` / `build-dashboard.mjs` / `pull-sheets.mjs`

## Decyzje

- Panel **nie fetchuje Google na żywo** z przeglądarki (CORS) — sync przez Node (`sheets:pull`)
- Postęp współpracy: poprawa vs start, bez % celów
- Na start: lokalne CSV = ten sam format co Sheet

## Następny krok

1. Utworzyć Google Sheet (import CSV) i wkleić ID/GID do `config.js`
2. `npm run sheets:pull` → sprawdzić, że zmiana w arkuszu wchodzi do panelu
3. Po akceptacji: deploy + później GSC/GA4
