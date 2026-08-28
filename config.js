/**
 * Konfiguracja źródła danych panelu.
 *
 * 1. Utwórz arkusz wg SHEETS.md (import CSV z data/sheets/).
 * 2. Udostępnij: „Każdy, kto ma link” → Widok.
 * 3. Wklej SHEET_ID poniżej i uzupełnij GID każdej zakładki.
 * 4. Uruchom: npm run sheets:pull
 */
window.DASHBOARD_CONFIG = {
  /** "local" = data/dashboard.json | "sheets" = pull najpierw, potem local */
  source: "local",

  /** ID z URL: https://docs.google.com/spreadsheets/d/THIS_PART/edit */
  sheetId: "",

  /**
   * GID zakładki: otwórz zakładkę → skopiuj gid= z URL.
   * Nazwy muszą zgadzać się z plikami w data/sheets/.
   */
  tabs: {
    client: "0",
    kpis: "",
    effects: "",
    trend: "",
    funnel: "",
    conversion_types: "",
    pages: "",
    keywords: "",
    keyword_summary: "",
    improvements: "",
    directions: "",
    work: "",
    seo_movers: "",
    copy: ""
  }
};
