# SEO Client Dashboard — kontekst projektu i plan działania

## 1. Cel projektu

Celem jest zbudowanie lekkiego, profesjonalnego panelu klienta dla usług SEO.

Panel nie ma być tylko raportem pozycji fraz. Ma przede wszystkim pokazywać klientowi **wartość biznesową współpracy SEO**:

- ruch organiczny,
- konwersje,
- leady,
- kliknięcia telefonu,
- wysłane formularze,
- zakupy lub rezerwacje — zależnie od typu klienta,
- zmiany względem poprzedniego okresu i od startu współpracy,
- kierunki rozwoju współpracy (bez gwarantowanych targetów),
- zmiany pozycji słów kluczowych,
- wykonane prace SEO.

Najważniejsza zasada:

> Najpierw pokazujemy klientowi efekt biznesowy, dopiero potem metryki SEO.

Panel jest przeznaczony głównie dla polskich klientów, więc UI ma być po polsku.

---

## 2. Główne założenia

### Frontend

- Next.js
- TypeScript
- Tailwind CSS
- shadcn/ui lub podobny lekki system komponentów
- Recharts do wykresów
- jasny motyw
- estetyka nowoczesna, premium, agencyjna
- bez dark mode jako priorytetu
- dużo światła, dobry spacing, czytelna typografia
- panel ma wyglądać profesjonalnie, ale nie przesadnie "enterprise"

### Dane

Na początku dane są fikcyjne / mockowane.

Docelowo:

- Google Search Console API
- Google Analytics 4 Data API
- Google Sheets
- DataForSEO
- opcjonalnie n8n jako warstwa automatyzacji

Google Sheets ma pełnić rolę **operacyjnego centrum sterowania**.

W Sheets będą przechowywane m.in.:

- KPI (metryki i zmiany okresowe),
- kierunki rozwoju współpracy,
- konfiguracje klienta,
- ręczne notatki,
- wykonane prace,
- wybrane dane SEO,
- dane z zewnętrznych API po synchronizacji.

Panel ma czytać dane z arkusza i wyświetlać je w atrakcyjnej formie.

---

## 3. Przepływ danych

Docelowy kierunek:

```text
Google Search Console ──────┐
Google Analytics 4 ─────────┤
DataForSEO ─────────────────┤
Ręczne KPI / kierunki ─────┤
Wykonane prace ─────────────┤
                            ▼
                     Google Sheets
                            │
                            ▼
                      Next.js Panel
```

W późniejszym etapie możliwe jest dodanie Supabase/Postgres jako bazy, ale nie jest to wymagane dla MVP.

---

## 4. Autoryzacja klientów

Preferowany model na początek:

- klient dodaje jedno konto agencyjne do Google Search Console,
- klient dodaje to samo konto do Google Analytics 4,
- backend używa autoryzacji Google i pobiera dane tylko z properties dostępnych dla tego konta.

Nie budujemy na początku publicznego mechanizmu typu "Połącz swoje konto Google".

To ma ograniczyć komplikacje związane z OAuth i weryfikacją aplikacji.

Każdy klient ma przypisane:

- GSC property,
- GA4 property,
- Google Sheet ID,
- ewentualnie DataForSEO config.

---

## 5. Struktura panelu klienta

Docelowe główne zakładki:

1. Przegląd
2. Konwersje
3. Wyniki SEO
4. Słowa kluczowe
5. Postęp współpracy
6. Wykonane prace / Raporty

Nie wszystkie zakładki muszą być gotowe od razu.

MVP zaczyna się od:

- Przegląd
- Konwersje
- Słowa kluczowe
- Postęp współpracy
- Wykonane prace

---

## 6. Przegląd — ekran główny

Najważniejszy ekran całego panelu.

Powinien zawierać:

### Główne KPI

Karty mierzonych wskaźników porównujemy do **pierwszego miesiąca współpracy** (nie do poprzedniego miesiąca). Trend miesięczny i tak widać na wykresie.

Przykładowe karty:

- Ruch organiczny
- Konwersje
- Współczynnik konwersji
- Frazy w TOP10

Przykład:

```text
Ruch organiczny
6 720
+4%
vs pierwszy miesiąc · 6 480
```

### Efekty współpracy (łącznie od startu)

Osobna karta podsumowuje **ile klient zyskał w całym okresie współpracy** — sumy / łączne efekty, a nie porównanie „teraz vs pierwszy miesiąc”.

Trend względem startu i tak widać na wykresie.

Przykład:

```text
Łącznie od startu współpracy
marzec–sierpień 2026

Wejścia organiczne
11 417
łącznie w okresie współpracy

Konwersje z SEO
390
łącznie pozyskane leady

Frazy w TOP 10
74
aktualnie · start: 52
```

To nie jest gwarancja przyszłego wyniku — to podsumowanie tego, co już zostało wypracowane.

### Trend

Wykres pokazujący:

- ruch organiczny,
- konwersje,
- najlepiej ostatnie 6 miesięcy.

### Rozbicie konwersji

Np.:

- Formularze
- Telefony
- E-mail
- Rezerwacje
- Zakupy

Ta sekcja musi być konfigurowalna per klient.

### Najlepsze podstrony

Tabela np.:

| Podstrona | Kliknięcia | Zmiana | Konwersje |
|---|---:|---:|---:|
| /usluga-a | 441 | +32% | 17 |
| /usluga-b | 318 | +11% | 12 |

---

## 7. Konwersje

Panel nie może zakładać jednego typu konwersji.

Każdy klient może mieć inne eventy.

Przykładowe eventy:

```text
form_view
form_start
form_submit

phone_click

email_click

whatsapp_click

booking_start
booking_complete

quote_request

add_to_cart
purchase
```

Dla jednego klienta konwersją może być:

- wysłanie formularza,
- kliknięcie telefonu.

Dla innego:

- zakup.

Dla jeszcze innego:

- rezerwacja konsultacji.

Panel musi obsługiwać konfigurację konwersji per klient.

### Funnel

Przykład:

```text
Wejścia organiczne
2 481
↓
Dotarło do formularza
612
↓
Rozpoczęło formularz
183
↓
Wysłało formularz
94
```

---

## 8. Wyniki SEO

Dane z Google Search Console.

Pokazujemy:

- kliknięcia,
- wyświetlenia,
- CTR,
- średnią pozycję,
- najlepsze strony,
- największe wzrosty,
- największe spadki.

Terminologia w UI ma być po polsku.

Preferowane nazwy:

- Ruch organiczny
- Kliknięcia
- Wyświetlenia
- Średnia pozycja
- Współczynnik CTR
- Najlepsze podstrony
- Największe wzrosty
- Największe spadki

---

## 9. Słowa kluczowe

Tabela powinna zawierać:

- Fraza
- Search volume / Liczba wyszukiwań
- Pozycja początkowa
- Aktualna pozycja
- Zmiana
- URL / landing page

UI po polsku.

Przykład:

| Fraza | Liczba wyszukiwań | Start | Teraz | Zmiana |
|---|---:|---:|---:|---:|
| projektant wnętrz szczecin | 1300 | 18 | 5 | +13 |

Filtry:

- TOP3
- TOP10
- 11–20
- Wzrosty
- Spadki

Docelowo źródłem danych może być DataForSEO.

---

## 10. Postęp współpracy (zamiast sztywnych celów)

W SEO nie gwarantujemy konkretnych pozycji, wolumenu ruchu ani liczby konwersji.

Dlatego panel **nie używa KPI jako obietnicy wyniku** typu:

- „10 000 wejść”,
- „TOP 3 na frazę X”,
- „110 konwersji w miesiącu”,
- „85% planu miesiąca wykonane”.

Zamiast tego pokazujemy trzy warstwy:

### 1. Efekty współpracy

- bieżące KPI: **vs pierwszy miesiąc współpracy** (z wartością startową),
- osobno: **łączne efekty od startu współpracy** (sumy ruchu, konwersji itd.),
- trend w czasie widać na wykresie.

### 2. Kierunki rozwoju

Jakościowe kierunki pracy, bez sztywnego targetu liczbowego i **bez porównań „vs poprzedni miesiąc”** w tej sekcji:

- zwiększanie ruchu organicznego,
- pozyskiwanie większej liczby wartościowych leadów,
- poprawa widoczności najważniejszych usług,
- rozwój treści edukacyjnych.

Statusy (opcjonalnie): **w toku** / **stały element** / **wymaga uwagi**.

Sygnały opisują fokus pracy, nie wynik m/m.

### 3. Realizacja współpracy

Lista wykonanych prac i plan na kolejny miesiąc.

Bez procentu typu „85% planu miesiąca wykonane”.

Realny log SEO bywa „przyziemny” i tak ma być w panelu — konkretnie:

- optymalizacja / edycja podstron,
- linkowanie wewnętrzne,
- nowe lub zaktualizowane wpisy blogowe,
- drobne poprawki techniczne,
- audyty wybranych sekcji strony.

Lepiej kilka konkretnych punktów niż ogólne hasła typu „content” albo „SEO on-page”.

Źródło: Google Sheets lub dane ręczne.

---

## 11. Wykonane prace

Sekcja ma pokazywać klientowi, co faktycznie zostało wykonane — również „codzienną” pracę SEO, nie tylko duże projekty.

Przykład:

```text
Sierpień 2026

✓ Audyt SEO stron zabiegowych (tytuły, nagłówki, CTA, schema)
✓ Optymalizacja podstrony „Żylaki”
✓ Linkowanie wewnętrzne zabiegi ↔ blog (ok. 20 linków)
✓ 2 nowe artykuły + edycja starszego wpisu
✓ Drobne poprawki techniczne (meta, alty, canonicale)
```

Dodatkowo:

```text
Plan na wrzesień

→ Rozbudowa treści pod ablację laserową
→ 2–3 artykuły blogowe
→ Kolejna runda linkowania wewnętrznego
→ Optymalizacja „Skleroterapia” i „USG Doppler”
→ Przegląd GSC po wdrożeniach
```

Możliwe pole na komentarz miesiąca / podsumowanie.

Zasada: opisywać konkret (co / gdzie / w jakim zakresie), bez pustych haseł.

---

## 12. Panel administratora

W przyszłości właściciel/agencja ma mieć osobny ekran admina.

Przykład:

| Klient | Leady | Ruch SEO | Trend | Status |
|---|---:|---:|---|---|
| Firma A | +31% | +18% | rosnący | dobrze |
| Firma B | -4% | +3% | stabilny | uwaga |
| Firma C | -24% | -11% | spadający | problem |

Po kliknięciu klienta otwiera się jego dashboard.

---

## 13. Język panelu

Panel jest dla polskich klientów.

Preferowane nazwy UI:

- Przegląd
- Konwersje
- Wyniki SEO
- Słowa kluczowe
- Postęp współpracy
- Kierunki rozwoju
- Efekty współpracy
- Wykonane prace
- Raporty
- Ruch organiczny
- Kliknięcia
- Wyświetlenia
- Średnia pozycja
- Liczba wyszukiwań
- Aktualna pozycja
- Pozycja początkowa
- Współczynnik konwersji
- Wysłane formularze
- Kliknięcia telefonu
- Zakupy
- Rezerwacje
- Od początku współpracy
- vs pierwszy miesiąc współpracy
- od startu współpracy

Nie używać angielskich nazw w UI, jeśli istnieje naturalny polski odpowiednik.

Nazwy techniczne w kodzie mogą pozostać po angielsku.

---

## 14. Wygląd

Wymagania wizualne:

- jasne tło,
- nowoczesny dashboard,
- nie może wyglądać jak darmowy admin template z 2018 roku,
- subtelne obramowania,
- mało agresywnych kolorów,
- czytelne karty KPI,
- eleganckie wykresy,
- dużo przestrzeni,
- dobra hierarchia informacji,
- nowoczesna typografia,
- główna treść ma być łatwa do zrozumienia również dla nietechnicznego klienta.

Kolory statusów mogą być wykorzystywane oszczędnie:

- fiolet — główny akcent interfejsu, nawigacji, linków i głównego wykresu,
- turkus / zielony — wzrost, pozytywny wynik i druga seria wykresu,
- czerwony — spadek / problem,
- bursztynowy — wymaga uwagi,
- neutralny — brak zmiany.

Estetyka: lekka aplikacja SaaS — neutralne tło, białe karty, subtelne obramowania, minimalne cienie i wyraziste, ale oszczędne akcenty fioletowo-turkusowe.

Nie przesadzać z gradientami, cieniami i efektami.

---

## 15. Zasada projektowa

Każdy ekran powinien odpowiadać na pytanie klienta:

> "Co zyskałem dzięki tej współpracy?"

Nie projektować dashboardu wyłącznie pod SEO specjalistę.

Dane techniczne są drugorzędne wobec:

- leadów,
- konwersji,
- sprzedaży,
- wzrostu ruchu,
- kierunku zmian w czasie współpracy.

KPI służą do **monitorowania efektów i kierunku zmian**, nie są gwarantowanymi targetami SEO.

---

## 16. Kolejność developmentu

### Etap 1 — UI na mock danych

Cel:

- dopracować wygląd,
- układ,
- typografię,
- kolejność informacji,
- zachowanie desktop/mobile.

Bez API.

### Etap 2 — model danych

Przygotować wspólny format danych dla komponentów.

UI nie powinien wiedzieć, czy dane pochodzą z mocka, Google Sheets czy API.

Przykład:

```ts
type DashboardData = {
  organicTraffic: number;
  conversions: number;
  conversionRate: number;
  top10Keywords: number;
};
```

### Etap 3 — Google Sheets

Podłączyć Google Sheets jako pierwsze realne źródło.

Zachować istniejące komponenty.

Zmienić tylko warstwę pobierania danych.

### Etap 4 — GSC

Synchronizacja:

- kliknięć,
- wyświetleń,
- CTR,
- pozycji,
- queries,
- landing pages.

### Etap 5 — GA4

Synchronizacja:

- users/sessions,
- organic traffic,
- eventy,
- konwersje,
- funnel.

### Etap 6 — DataForSEO

Dodać:

- rank tracking,
- search volume,
- dane słów kluczowych.

### Etap 7 — automatyzacja

Cron/n8n:

- okresowe pobieranie danych,
- zapis do Sheets lub bazy,
- aktualizacja panelu.

---

## 17. Ważne zasady dla Cursora

### NIE robić

- nie przepisywać całej aplikacji bez potrzeby,
- nie zmieniać stacku bez wyraźnego polecenia,
- nie dodawać bazy danych, jeśli zadanie tego nie wymaga,
- nie dodawać auth do etapu UI,
- nie podpinać API przed zaakceptowaniem layoutu,
- nie tworzyć zbędnych abstrakcji,
- nie dodawać miliona bibliotek,
- nie używać angielskich labeli w panelu klienta,
- nie zmieniać wyglądu innych sekcji, jeśli polecenie dotyczy jednej sekcji.

### Robić

- utrzymywać komponentową strukturę,
- tworzyć małe, wielokrotnego użytku komponenty,
- trzymać dane mock w osobnym pliku,
- oddzielać warstwę danych od UI,
- zachować responsywność,
- zachować spójną typografię i spacing,
- komentować tylko miejsca, które nie są oczywiste,
- preferować prosty i czytelny kod.

---

## 18. Jak Cursor powinien korzystać z tego pliku

Plik `PROJECT_CONTEXT.md` jest źródłem prawdy dla:

- celu projektu,
- architektury,
- terminologii,
- UX,
- kolejności developmentu,
- źródeł danych,
- zasad projektowych.

Przed większą zmianą Cursor powinien przeczytać ten plik.

Jeśli instrukcja użytkownika jest sprzeczna z tym plikiem:

1. najnowsza bezpośrednia instrukcja użytkownika ma pierwszeństwo,
2. następnie należy zaktualizować `PROJECT_CONTEXT.md`, jeśli zmiana jest trwała.

Po istotnych decyzjach architektonicznych lub produktowych należy dopisać je do tego pliku.

---

## 19. Obecny status

Aktualnie:

- istnieje kompletny wizualny prototyp SPA HTML/CSS/JS (`index.html`, `styles.css`, `app.js`),
- działa nawigacja: Przegląd, Konwersje, Wyniki SEO, Słowa kluczowe, Postęp współpracy, Wykonane prace,
- dane pochodzą z `data/dashboard.json` budowanego z CSV / Google Sheets (`SHEETS.md`),
- ekran **Przegląd** jest zaakceptowanym kierunkiem wizualnym,
- backend i integracje NIE są jeszcze priorytetem,
- po akceptacji całego prototypu przeniesiemy layout do Next.js.

Decyzja produktowa (zatwierdzona):

- bez gwarancji wyników SEO,
- mierzone KPI na Przeglądzie: **vs pierwszy miesiąc współpracy**,
- osobno: łączne efekty od startu,
- ekran **Postęp współpracy**: poprawa względem startu (start → teraz + zmiana), **bez celów i % do zaliczenia**,
- dane demo: **Doppler Instytut** (`dopplerinstytut.pl`),
- paleta: fiolet (UI) + turkus (wzrosty).

Szczegóły: `PROGRESS.md`.

Następny krok:

> utworzyć Google Sheet z `data/sheets/` → `config.js` (ID + GID) → `npm run sheets:pull` → potem deploy / Next.js.
