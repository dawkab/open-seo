# Google Search Console → panel

Prosty sync: **raz logujesz się Google**, potem jedna komenda aktualizuje dane w panelu.

## Co sync robi

Z GSC pobiera i zapisuje do `data/sheets/`:

| Zakładka | Co się aktualizuje |
|---|---|
| `trend` | kliknięcia, wyświetlenia, CTR, pozycja (miesięcznie) |
| `kpis` (widok SEO) | 4 karty na ekranie Wyniki SEO |
| `pages` (widok SEO) | top strony |
| `keywords` | top 50 fraz (pozycja, landing; wolumen/cel zostają z arkusza jeśli były) |

**Nie nadpisuje:** konwersji, lejka, prac, kierunków — to nadal arkusz / ręcznie (później GA4).

Potem buduje `data/dashboard.json` — panel odświeżasz w przeglądarce.

---

## Setup (jednorazowo, ~10 min)

### 1. Google Cloud

1. [console.cloud.google.com](https://console.cloud.google.com) → nowy projekt (np. `seo-panel-doppler`)
2. **APIs & Services → Enable APIs** → włącz **Google Search Console API**
3. **OAuth consent screen** → External → dodaj swój email → scopes: dodaj `.../auth/webmasters.readonly`
4. **Credentials → Create Credentials → OAuth client ID**
   - Application type: **Desktop app**
   - Pobierz JSON
5. Zapisz plik jako:  
   `credentials/gsc-oauth.json`

### 2. Plik `.env`

Skopiuj `.env.example` → `.env` i ustaw URL **dokładnie jak w GSC**:

```env
GSC_SITE_URL=https://dopplerinstytut.pl/
```

(albo `sc-domain:dopplerinstytut.pl` — sprawdź w GSC → ustawienia właściwości)

Opcjonalnie baseline fraz (start współpracy):

```env
GSC_BASELINE_START=2026-08-05
GSC_BASELINE_END=2026-08-31
```

### 3. Logowanie

```bash
npm run gsc:auth
```

Otwórz link → zaloguj konto z dostępem do GSC Dopplera → wklej kod → token zapisze się w `.gsc-token.json`.

---

## Codzienny workflow

```bash
npm run gsc:sync
npm run proto
```

Odśwież panel. W nagłówku zobaczysz datę sync GSC.

Pełny refresh (arkusz + GSC):

```bash
npm run sheets:pull   # jeśli masz podpięty Google Sheet
npm run gsc:sync
```

---

## Uwagi

- GSC ma **2–3 dni opóźnienia** — sync bierze dane do „wczoraj minus 3 dni”.
- Token OAuth odświeża się sam; jak wygaśnie — ponownie `npm run gsc:auth`.
- Pliki `.env`, `.gsc-token.json`, `credentials/` **nie commituj** (są w `.gitignore`).
- Konto Google musi mieć dostęp do właściwości Doppler w Search Console (pełny lub co najmniej odczyt).
