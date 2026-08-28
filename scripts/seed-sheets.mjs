/**
 * Zapisuje startowy zestaw CSV (Doppler Instytut) do data/sheets/.
 * npm run sheets:seed
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { toCsv } from "./csv.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.join(__dirname, "..", "data", "sheets");

function write(name, headers, rows) {
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, `${name}.csv`), toCsv(headers, rows), "utf8");
  console.log(`wrote ${name}.csv (${rows.length} rows)`);
}

write(
  "client",
  ["key", "value"],
  [
    { key: "name", value: "Doppler Instytut" },
    { key: "domain", value: "dopplerinstytut.pl" },
    { key: "status", value: "Współpraca aktywna · miesiąc 1/3" },
    { key: "periodLabel", value: "Sierpień 2026" },
    { key: "firstMonthLabel", value: "Sierpień 2026" },
    { key: "cooperationStart", value: "5 sierpnia 2026" }
  ]
);

write(
  "copy",
  ["key", "value"],
  [
    {
      key: "effects_title",
      value: "Łącznie od startu współpracy"
    },
    {
      key: "effects_since",
      value: "od 5 sierpnia 2026 · podsumowanie efektów"
    },
    {
      key: "directions_title",
      value: "Kierunki rozwoju"
    },
    {
      key: "directions_intro",
      value:
        "Zgodnie z umową: widoczność kluczowych zabiegów, pozycja ekspercka w embolizacji, ruch z Google i kontakty — bez gwarancji konkretnych wyników."
    },
    {
      key: "work_done_period",
      value: "Sierpień 2026 · miesiąc 1"
    },
    {
      key: "work_plan_period",
      value: "Plan na wrzesień · miesiąc 2"
    },
    {
      key: "progress_intro",
      value:
        "Pokazujemy, o ile wyniki poprawiły się od pierwszego miesiąca współpracy — bez sztywnych celów do „zaliczenia”."
    },
    {
      key: "progress_since",
      value: "vs pierwszy miesiąc współpracy · Sierpień 2026"
    },
    {
      key: "work_current_label",
      value: "Sierpień 2026 · miesiąc 1"
    },
    {
      key: "work_current_summary",
      value:
        "Miesiąc fundamentu: dostępy, audyt, mapa fraz, pierwsze optymalizacje i pakiet UX. KPI kierunkowe przedstawione bez gwarancji wyniku."
    },
    {
      key: "work_next_label",
      value: "Plan na wrzesień · miesiąc 2"
    }
  ]
);

write(
  "kpis",
  ["view", "id", "label", "displayValue", "startDisplay", "changeLabel", "direction", "hint"],
  [
    { view: "overview", id: "organicTraffic", label: "Ruch organiczny", displayValue: "6 720", startDisplay: "6 480", changeLabel: "+4%", direction: "up", hint: "" },
    { view: "overview", id: "conversions", label: "Konwersje kontaktowe", displayValue: "118", startDisplay: "108", changeLabel: "+9%", direction: "up", hint: "" },
    { view: "overview", id: "conversionRate", label: "Współczynnik konwersji", displayValue: "1,8%", startDisplay: "1,7%", changeLabel: "+0,1 pp", direction: "up", hint: "" },
    { view: "overview", id: "top10Keywords", label: "Frazy w TOP 10", displayValue: "86", startDisplay: "81", changeLabel: "+5", direction: "up", hint: "" },
    { view: "conversions", id: "", label: "Konwersje łącznie", displayValue: "118", startDisplay: "", changeLabel: "+9%", direction: "up", hint: "vs poprzedni okres" },
    { view: "conversions", id: "", label: "Współczynnik konwersji", displayValue: "1,8%", startDisplay: "", changeLabel: "+0,1 pp", direction: "up", hint: "z ruchu organicznego" },
    { view: "conversions", id: "", label: "Formularze", displayValue: "32", startDisplay: "", changeLabel: "+14%", direction: "up", hint: "event: form_submit" },
    { view: "conversions", id: "", label: "Telefony", displayValue: "39", startDisplay: "", changeLabel: "+8%", direction: "up", hint: "event: phone_click" },
    { view: "seo", id: "", label: "Kliknięcia", displayValue: "4 820", startDisplay: "", changeLabel: "+7%", direction: "up", hint: "vs poprzedni okres" },
    { view: "seo", id: "", label: "Wyświetlenia", displayValue: "86 400", startDisplay: "", changeLabel: "+5%", direction: "up", hint: "vs poprzedni okres" },
    { view: "seo", id: "", label: "CTR", displayValue: "5,6%", startDisplay: "", changeLabel: "+0,2 pp", direction: "up", hint: "współczynnik klikalności" },
    { view: "seo", id: "", label: "Średnia pozycja", displayValue: "18,4", startDisplay: "", changeLabel: "-1,2", direction: "up", hint: "niższa = lepiej" }
  ]
);

write(
  "effects",
  ["label", "valueLabel", "detail"],
  [
    { label: "Wejścia organiczne", valueLabel: "6 720", detail: "w bieżącym miesiącu współpracy (miesiąc 1)" },
    { label: "Konwersje kontaktowe", valueLabel: "118", detail: "CTA, telefon i formularz z ruchu SEO" },
    { label: "Frazy w TOP 10", valueLabel: "86", detail: "aktualnie · punkt startowy po audycie: 81" }
  ]
);

write(
  "trend",
  ["month", "traffic", "conversions", "rate", "clicks", "impressions", "ctr", "position"],
  [
    { month: "Mar", traffic: "6120", conversions: "96", rate: "1.57", clicks: "4120", impressions: "78000", ctr: "5.3", position: "20.1" },
    { month: "Kwi", traffic: "6280", conversions: "101", rate: "1.61", clicks: "4280", impressions: "80200", ctr: "5.3", position: "19.6" },
    { month: "Maj", traffic: "6410", conversions: "104", rate: "1.62", clicks: "4410", impressions: "82100", ctr: "5.4", position: "19.2" },
    { month: "Cze", traffic: "6350", conversions: "99", rate: "1.56", clicks: "4350", impressions: "81800", ctr: "5.3", position: "19.4" },
    { month: "Lip", traffic: "6480", conversions: "108", rate: "1.67", clicks: "4510", impressions: "84200", ctr: "5.4", position: "19.0" },
    { month: "Sie", traffic: "6720", conversions: "118", rate: "1.76", clicks: "4820", impressions: "86400", ctr: "5.6", position: "18.4" }
  ]
);

write(
  "funnel",
  ["label", "value"],
  [
    { label: "Wejścia organiczne", value: "6720" },
    { label: "Dotarło do strony kontaktu / CTA", value: "1240" },
    { label: "Kliknęło CTA lub telefon", value: "310" },
    { label: "Wysłało formularz lub zadzwoniło", value: "118" }
  ]
);

write(
  "conversion_types",
  ["id", "label", "value", "share", "changeLabel", "direction", "note"],
  [
    { id: "cta_click", label: "Kliknięcia w CTA", value: "47", share: "40%", changeLabel: "+11%", direction: "up", note: "" },
    { id: "phone_click", label: "Kliknięcia telefonu", value: "39", share: "33%", changeLabel: "+8%", direction: "up", note: "" },
    { id: "form_submit", label: "Wysłane formularze", value: "32", share: "27%", changeLabel: "+14%", direction: "up", note: "" },
    { id: "email_click", label: "Kliknięcia e-mail", value: "0", share: "0%", changeLabel: "0", direction: "flat", note: "typ dostępny, obecnie nieaktywny" },
    { id: "booking_complete", label: "Rezerwacje", value: "0", share: "0%", changeLabel: "0", direction: "flat", note: "przykład typu konfigurowalnego per klient" }
  ]
);

write(
  "pages",
  ["view", "page", "clicks", "impressions", "ctr", "position", "conversions", "rate", "changeLabel", "direction"],
  [
    { view: "overview", page: "/embolizacja", clicks: "420", impressions: "", ctr: "", position: "", conversions: "19", rate: "", changeLabel: "+12%", direction: "up" },
    { view: "overview", page: "/zylaki", clicks: "580", impressions: "", ctr: "", position: "", conversions: "24", rate: "", changeLabel: "+6%", direction: "up" },
    { view: "overview", page: "/skleroterapia", clicks: "390", impressions: "", ctr: "", position: "", conversions: "16", rate: "", changeLabel: "+5%", direction: "up" },
    { view: "overview", page: "/usg-doppler", clicks: "310", impressions: "", ctr: "", position: "", conversions: "14", rate: "", changeLabel: "+3%", direction: "up" },
    { view: "overview", page: "/kontakt", clicks: "265", impressions: "", ctr: "", position: "", conversions: "28", rate: "", changeLabel: "+8%", direction: "up" },
    { view: "conversions", page: "/kontakt", clicks: "", impressions: "", ctr: "", position: "", conversions: "28", rate: "10,6%", changeLabel: "+8%", direction: "up" },
    { view: "conversions", page: "/zylaki", clicks: "", impressions: "", ctr: "", position: "", conversions: "24", rate: "4,1%", changeLabel: "+6%", direction: "up" },
    { view: "conversions", page: "/embolizacja", clicks: "", impressions: "", ctr: "", position: "", conversions: "19", rate: "4,5%", changeLabel: "+12%", direction: "up" },
    { view: "conversions", page: "/skleroterapia", clicks: "", impressions: "", ctr: "", position: "", conversions: "16", rate: "4,1%", changeLabel: "+5%", direction: "up" },
    { view: "conversions", page: "/usg-doppler", clicks: "", impressions: "", ctr: "", position: "", conversions: "14", rate: "4,5%", changeLabel: "+3%", direction: "up" },
    { view: "seo", page: "/zylaki", clicks: "580", impressions: "9200", ctr: "6,3%", position: "8.2", conversions: "", rate: "", changeLabel: "+6%", direction: "up" },
    { view: "seo", page: "/embolizacja", clicks: "420", impressions: "6100", ctr: "6,9%", position: "14.1", conversions: "", rate: "", changeLabel: "+12%", direction: "up" },
    { view: "seo", page: "/skleroterapia", clicks: "390", impressions: "7800", ctr: "5,0%", position: "11.4", conversions: "", rate: "", changeLabel: "+5%", direction: "up" },
    { view: "seo", page: "/usg-doppler", clicks: "310", impressions: "5400", ctr: "5,7%", position: "9.8", conversions: "", rate: "", changeLabel: "+3%", direction: "up" },
    { view: "seo", page: "/kontakt", clicks: "265", impressions: "4100", ctr: "6,5%", position: "7.1", conversions: "", rate: "", changeLabel: "+8%", direction: "up" }
  ]
);

write(
  "keywords",
  ["phrase", "volume", "start", "current", "target", "change", "url", "bucket", "trend"],
  [
    { phrase: "embolizacja żylaków przymacicza", volume: "320", start: "18", current: "14", target: "10", change: "4", url: "/embolizacja", bucket: "11-20", trend: "up" },
    { phrase: "embolizacja warszawa", volume: "210", start: "22", current: "16", target: "10", change: "6", url: "/embolizacja", bucket: "11-20", trend: "up" },
    { phrase: "żylaki warszawa", volume: "2400", start: "11", current: "9", target: "5", change: "2", url: "/zylaki", bucket: "top10", trend: "up" },
    { phrase: "skleroterapia warszawa", volume: "880", start: "13", current: "11", target: "8", change: "2", url: "/skleroterapia", bucket: "11-20", trend: "up" },
    { phrase: "flebolog warszawa", volume: "1600", start: "19", current: "15", target: "10", change: "4", url: "/", bucket: "11-20", trend: "up" },
    { phrase: "usg doppler żył warszawa", volume: "720", start: "8", current: "5", target: "3", change: "3", url: "/usg-doppler", bucket: "top10", trend: "up" },
    { phrase: "ablacja laserowa żylaków", volume: "480", start: "24", current: "17", target: "10", change: "7", url: "/ablacja-laserowa", bucket: "11-20", trend: "up" },
    { phrase: "leczenie żylaków warszawa", volume: "1300", start: "14", current: "12", target: "8", change: "2", url: "/zylaki", bucket: "11-20", trend: "up" },
    { phrase: "pajączki na nogach leczenie", volume: "1900", start: "21", current: "23", target: "15", change: "-2", url: "/pajakczki", bucket: "other", trend: "down" },
    { phrase: "chirurg naczyniowy warszawa", volume: "1000", start: "9", current: "7", target: "5", change: "2", url: "/", bucket: "top10", trend: "up" },
    { phrase: "skleroterapia piankowa", volume: "590", start: "6", current: "3", target: "3", change: "3", url: "/skleroterapia", bucket: "top3", trend: "up" },
    { phrase: "żylaki przymacicza objawy", volume: "390", start: "16", current: "12", target: "8", change: "4", url: "/embolizacja", bucket: "11-20", trend: "up" }
  ]
);

write(
  "keyword_summary",
  ["label", "displayValue", "changeLabel", "direction"],
  [
    { label: "Frazy w TOP 3", displayValue: "24", changeLabel: "+3", direction: "up" },
    { label: "Frazy w TOP 10", displayValue: "86", changeLabel: "+5", direction: "up" },
    { label: "Frazy 11–20", displayValue: "61", changeLabel: "+2", direction: "up" },
    { label: "Monitorowane frazy", displayValue: "180", changeLabel: "+12", direction: "up" }
  ]
);

write(
  "improvements",
  ["label", "startDisplay", "currentDisplay", "changeLabel", "direction", "detail"],
  [
    { label: "Ruch organiczny", startDisplay: "6 480", currentDisplay: "6 720", changeLabel: "+4%", direction: "up", detail: "więcej wartościowych wejść z Google" },
    { label: "Konwersje kontaktowe", startDisplay: "108", currentDisplay: "118", changeLabel: "+9%", direction: "up", detail: "CTA, telefon i formularze" },
    { label: "Współczynnik konwersji", startDisplay: "1,7%", currentDisplay: "1,8%", changeLabel: "+0,1 pp", direction: "up", detail: "skuteczność ruchu organicznego" },
    { label: "Frazy w TOP 3", startDisplay: "21", currentDisplay: "24", changeLabel: "+3", direction: "up", detail: "najmocniejsza widoczność" },
    { label: "Frazy w TOP 10", startDisplay: "81", currentDisplay: "86", changeLabel: "+5", direction: "up", detail: "monitorowany zestaw fraz" },
    { label: "Średnia pozycja (GSC)", startDisplay: "19,0", currentDisplay: "18,4", changeLabel: "-0,6", direction: "up", detail: "niższa wartość = lepiej" }
  ]
);

write(
  "directions",
  ["view", "label", "description", "status", "statusLabel", "signal"],
  [
    { view: "overview", label: "Widoczność TOP 10 kluczowych zabiegów", description: "Wzmacnianie stron zabiegów, badań i schorzeń w organicznych wynikach Google.", status: "progress", statusLabel: "W toku", signal: "Priorytet miesiąca 1: fundament, audyt i pierwsze optymalizacje" },
    { view: "overview", label: "Pozycja ekspercka w embolizacji", description: "Umocnienie Doppler Instytut jako lidera merytorycznego w obszarze embolizacji.", status: "progress", statusLabel: "W toku", signal: "Klaster tematyczny i priorytetowe podstrony pod embolizację" },
    { view: "overview", label: "Wejścia z Google i działania kontaktowe", description: "Więcej wartościowego ruchu organicznego oraz przejść do CTA, telefonu i formularza.", status: "progress", statusLabel: "W toku", signal: "Pomiar konwersji + ścieżki użytkownika na stronach zabiegów" },
    { view: "overview", label: "Struktura treści, linkowanie i użyteczność", description: "Lepsza struktura Serwisu, linkowanie wewnętrzne oraz drobne usprawnienia UX/UI.", status: "progress", statusLabel: "W toku", signal: "Pakiet wizualno-funkcjonalny + linkowanie wewnętrzne" },
    { view: "progress", label: "Widoczność kluczowych zabiegów", description: "Wzmacniamy strony zabiegów i schorzeń, zwłaszcza embolizację.", status: "progress", statusLabel: "W toku", signal: "Priorytet: strony blisko TOP 10 i treści eksperckie" },
    { view: "progress", label: "Jakość ruchu i zapytań o wizytę", description: "Więcej sensownych wejść i przejść do CTA, telefonu oraz formularza.", status: "progress", statusLabel: "W toku", signal: "Mierzymy efekt biznesowy, nie sam ruch" },
    { view: "progress", label: "Autorytet i treść", description: "Rozwijamy klaster tematyczny oraz publikacje wspierające domenę.", status: "stable", statusLabel: "Stały element", signal: "Link building i content w planie miesiąca 2" }
  ]
);

write(
  "work",
  ["bucket", "periodLabel", "summary", "title", "detail", "status", "previewText"],
  [
    { bucket: "current", periodLabel: "Sierpień 2026 · miesiąc 1", summary: "Miesiąc fundamentu: dostępy, audyt, mapa fraz, pierwsze optymalizacje i pakiet UX. KPI kierunkowe przedstawione bez gwarancji wyniku.", title: "Dostępy i analityka", detail: "GSC, GA4/GTM, CMS — weryfikacja i konfiguracja pomiaru", status: "done", previewText: "" },
    { bucket: "current", periodLabel: "", summary: "", title: "Audyt SEO", detail: "Techniczny, treściowy i strukturalny przegląd Serwisu", status: "done", previewText: "" },
    { bucket: "current", periodLabel: "", summary: "", title: "Mapa słów kluczowych", detail: "Priorytety z naciskiem na embolizację i kluczowe zabiegi", status: "done", previewText: "" },
    { bucket: "current", periodLabel: "", summary: "", title: "KPI bazowe", detail: "Wartości startowe i propozycja KPI kierunkowych", status: "done", previewText: "" },
    { bucket: "current", periodLabel: "", summary: "", title: "Optymalizacja podstron", detail: "Pierwsze poprawki: embolizacja, żylaki, CTA", status: "done", previewText: "" },
    { bucket: "current", periodLabel: "", summary: "", title: "Pakiet UX/UI", detail: "Menu, typografia, kafelki CTA, spacing", status: "done", previewText: "" },
    { bucket: "current", periodLabel: "", summary: "", title: "Plan link buildingu", detail: "Rekomendacje publikacji na kolejne miesiące", status: "done", previewText: "" },
    { bucket: "current", periodLabel: "", summary: "", title: "Schema FAQ", detail: "Wdrożenie na wybranych stronach zabiegów", status: "in_progress", previewText: "" },
    { bucket: "history", periodLabel: "Lipiec 2026 · przed startem", summary: "Okres przed umową — dane bazowe z narzędzi zewnętrznych, bez działań agencyjnych w tym panelu.", title: "Baseline widoczności", detail: "Orientacyjnie DR 26, ~6,5 tys. ruchu, ~452 frazy organiczne", status: "done", previewText: "" },
    { bucket: "next", periodLabel: "Plan na wrzesień · miesiąc 2", summary: "", title: "Rozbudowa treści zabiegowych", detail: "Aktualizacja priorytetowych podstron i artykułów", status: "planned", previewText: "" },
    { bucket: "next", periodLabel: "", summary: "", title: "Klaster embolizacja", detail: "Start pierwszego klastra tematycznego", status: "planned", previewText: "" },
    { bucket: "next", periodLabel: "", summary: "", title: "Linkowanie wewnętrzne", detail: "Zabiegi ↔ blog ↔ kontakt", status: "planned", previewText: "" },
    { bucket: "next", periodLabel: "", summary: "", title: "Link building", detail: "Pierwsze publikacje i wartościowe domeny odsyłające", status: "planned", previewText: "" },
    { bucket: "next", periodLabel: "", summary: "", title: "Pomiar konwersji", detail: "Korekta CTA / telefon / formularz po audycie", status: "planned", previewText: "" },
    { bucket: "next", periodLabel: "", summary: "", title: "Analiza widoczności", detail: "Frazy 11–30 blisko TOP 10", status: "planned", previewText: "" },
    { bucket: "preview_done", periodLabel: "", summary: "", title: "", detail: "", status: "", previewText: "Uzyskanie i weryfikacja dostępów: Google Search Console, GA4/GTM, CMS" },
    { bucket: "preview_done", periodLabel: "", summary: "", title: "", detail: "", status: "", previewText: "Audyt techniczny, treściowy i strukturalny Serwisu + przegląd danych w GSC/GA4" },
    { bucket: "preview_done", periodLabel: "", summary: "", title: "", detail: "", status: "", previewText: "Mapa słów kluczowych i priorytetów (nacisk: embolizacja oraz kluczowe zabiegi)" },
    { bucket: "preview_done", periodLabel: "", summary: "", title: "", detail: "", status: "", previewText: "Wartości bazowe i propozycja KPI kierunkowych (ocena kierunku, bez gwarancji wyniku)" },
    { bucket: "preview_done", periodLabel: "", summary: "", title: "", detail: "", status: "", previewText: "Pierwsze optymalizacje priorytetowych podstron zabiegowych (m.in. embolizacja, żylaki)" },
    { bucket: "preview_done", periodLabel: "", summary: "", title: "", detail: "", status: "", previewText: "Pakiet drobnych usprawnień wizualnych i funkcjonalnych: menu, typografia, kafelki CTA, spacing" },
    { bucket: "preview_plan", periodLabel: "", summary: "", title: "", detail: "", status: "", previewText: "Rozbudowa lub aktualizacja priorytetowych podstron zabiegowych i artykułów" },
    { bucket: "preview_plan", periodLabel: "", summary: "", title: "", detail: "", status: "", previewText: "Start pierwszego klastra tematycznego wokół embolizacji" },
    { bucket: "preview_plan", periodLabel: "", summary: "", title: "", detail: "", status: "", previewText: "Kolejna runda linkowania wewnętrznego (zabiegi ↔ blog ↔ kontakt)" },
    { bucket: "preview_plan", periodLabel: "", summary: "", title: "", detail: "", status: "", previewText: "Rozpoczęcie pozyskiwania publikacji i wartościowych linków zewnętrznych" }
  ]
);

write(
  "seo_movers",
  ["kind", "page", "metric", "changeLabel", "detail"],
  [
    { kind: "gain", page: "/embolizacja", metric: "Kliknięcia", changeLabel: "+12%", detail: "420 kliknięć" },
    { kind: "gain", page: "/embolizacja-zylakow-przymacicza", metric: "Pozycja", changeLabel: "+4", detail: "18 → 14" },
    { kind: "gain", page: "/kontakt", metric: "CTR", changeLabel: "+0,8 pp", detail: "5,7% → 6,5%" },
    { kind: "loss", page: "/pajakczki", metric: "Kliknięcia", changeLabel: "-4%", detail: "188 kliknięć" },
    { kind: "loss", page: "/hemoroidy", metric: "Pozycja", changeLabel: "-2", detail: "16 → 18" },
    { kind: "loss", page: "/blog/objawy-niewydolnosci-zylnej", metric: "CTR", changeLabel: "-0,3 pp", detail: "4,1% → 3,8%" }
  ]
);

console.log("\nSeed gotowy. Następnie: npm run sheets:build");
