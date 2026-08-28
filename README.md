# SEO Client Dashboard — prototyp

Lekki prototyp panelu klienta SEO w Next.js, z polskimi etykietami i fikcyjnymi danymi.

## Uruchomienie

```bash
npm install
npm run dev
```

Następnie otwórz `http://localhost:3000`.

## Gdzie edytować

- `components/Dashboard.tsx` — układ i komponenty ekranu
- `lib/mockData.ts` — wszystkie dane demonstracyjne
- `app/globals.css` — cały wygląd

## Docelowe integracje

Projekt jest przygotowany tak, żeby później zastąpić `mockData.ts` danymi z:

- Google Sheets
- Google Search Console API
- GA4 Data API
- DataForSEO

Na początku warto zachować interfejs i dopiero potem podpinać źródła danych.
