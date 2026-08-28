# Fork OpenSEO — synchronizacja z upstream

Ten projekt bazuje na [every-app/open-seo](https://github.com/every-app/open-seo) z własnymi modyfikacjami panelu klienta (Doppler Instytut, GSC, Sheets, PL UI).

## Remotes

| Remote     | URL                                      | Rola                          |
|------------|------------------------------------------|-------------------------------|
| `origin`   | `https://github.com/dawkab/open-seo.git` | Twój fork — tu pushujesz zmiany |
| `upstream` | `https://github.com/every-app/open-seo.git` | Oficjalne OpenSEO — stąd ciągniesz aktualizacje |

Sprawdzenie:

```bash
git remote -v
```

## Branching

| Branch          | Opis |
|-----------------|------|
| `client-panel`  | Nasze modyfikacje — panel klienta Doppler, GSC, Sheets (tu pracujesz) |
| `main` (na fork)| Domyślnie kopia upstream — aktualizuj przez merge z `upstream/main` |

Praca na custom branchu:

```bash
git checkout client-panel
```

## Wciąganie aktualizacji z upstream

```bash
git fetch upstream
git checkout client-panel
git merge upstream/main
# albo: git rebase upstream/main
```

Przy konfliktach rozwiązuj ręcznie — nasze pliki panelu klienta (`app.js`, `date-filter.js`, `scripts/gsc-*`, `data/sheets/`) to warstwa custom, reszta może pochodzić z upstream.

## Wysyłanie własnych zmian

```bash
git push origin client-panel
```

## Pierwsze sklonowanie (inna maszyna)

```bash
git clone https://github.com/dawkab/open-seo.git seo-client-dashboard
cd seo-client-dashboard
git remote add upstream https://github.com/every-app/open-seo.git
git fetch upstream
```

## Sekrety (nie w repo)

Skopiuj lokalnie:

- `.env`
- `.gsc-token.json`
- `credentials/gsc-oauth.json`

Szablony i instrukcje: `GSC.md`, `credentials/README.txt`.
