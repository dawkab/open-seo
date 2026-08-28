# Google Sheets → panel SEO

Lokalny prototyp czyta `data/dashboard.json`.  
Ten plik budujesz z arkusza (zakładki = CSV w `data/sheets/`).

## Szybki start (bez Google, lokalnie)

```bash
npm run sheets:seed    # wypełnia data/sheets/*.csv danymi Doppler
npm run sheets:build   # buduje data/dashboard.json
npm run proto          # http://localhost:3456
```

Edytujesz CSV → `npm run sheets:build` → odśwież przeglądarkę.

## Jeden plik do Google Sheets (zalecane)

Wygenerowany Excel z wszystkimi zakładkami:

`data/SEO-Panel-Doppler-Instytut.xlsx`

```bash
npm run sheets:xlsx    # przebuduj .xlsx z CSV
```

W Google Sheets:
1. [sheets.google.com](https://sheets.google.com) → pusty arkusz **albo** od razu Importuj
2. **Plik → Importuj → Prześlij** → wybierz `SEO-Panel-Doppler-Instytut.xlsx`
3. Import lokalizacji: **Utwórz nowy arkusz kalkulacyjny**
4. Potwierdź — dostaniesz jeden plik z zakładkami `client`, `keywords`, `work` itd.

## Podpięcie prawdziwego Google Sheet

### 1. Utwórz arkusz

Opcja A (najprostsza): zaimportuj `data/SEO-Panel-Doppler-Instytut.xlsx` jak wyżej.

Opcja B: dla każdej zakładki **Plik → Importuj** CSV z `data/sheets/` i nazwij zakładki:

| Zakładka | Do czego |
|---|---|
| `client` | Nazwa, domena, okres, status |
| `copy` | Teksty / opisy sekcji |
| `kpis` | Karty KPI (overview / conversions / seo) |
| `effects` | Efekty współpracy (sumy) |
| `trend` | Miesięczne trendy |
| `funnel` | Lejek konwersji |
| `conversion_types` | Typy konwersji |
| `pages` | Top strony (overview / conversions / seo) |
| `keywords` | Frazy |
| `keyword_summary` | Podsumowanie fraz |
| `improvements` | Postęp współpracy (poprawa vs start) |
| `directions` | Kierunki (overview + progress) |
| `work` | Wykonane prace / plan / preview |
| `seo_movers` | Wzrosty i spadki SEO |

### 2. Udostępnij

**Udostępnij → Każdy, kto ma link → Widz.**  
(Na razie bez API key / OAuth — wystarczy publiczny odczyt CSV.)

### 3. Wklej ID i GID do `config.js`

- `sheetId` = fragment z URL:  
  `https://docs.google.com/spreadsheets/d/`**`SHEET_ID`**`/edit`
- Dla każdej zakładki otwórz ją i skopiuj `gid=` z URL do `config.tabs`.

Przykład:

```js
sheetId: "1AbC...",
tabs: {
  client: "0",
  kpis: "123456789",
  // ...
}
```

### 4. Synchronizacja

```bash
npm run sheets:pull
```

Skrypt:
1. pobiera CSV z Google,
2. nadpisuje `data/sheets/`,
3. buduje `data/dashboard.json`.

Potem odśwież panel.

## Google Search Console (Doppler)

Automatyczny sync GSC → CSV → panel:

```bash
npm run gsc:auth    # jednorazowo — logowanie Google
npm run gsc:sync    # pobierz dane i zbuduj dashboard.json
```

Szczegóły: **GSC.md**

## Workflow agencji

1. Edytujesz liczby / frazy / prace w Google Sheet.
2. Lokalnie: `npm run sheets:pull`.
3. Pokazujesz panel klientowi (localhost albo później serwer).

## Ważne

- Panel **nie łączy się na żywo** z Google przy każdym odświeżeniu przeglądarki (CORS + prostota). Sync jest świadomy przez `sheets:pull`.
- Nie gwarantujemy wyników SEO — w arkuszu trzymaj poprawę vs start, nie sztywne cele % do zaliczenia.
- Kolumna `target` w `keywords` = kierunek pracy, nie obietnica pozycji.
