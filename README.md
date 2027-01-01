# project-toolkit

Biblioteka skilli, konwencji, konfiguracji narzędzi i sprawdzonych przykładów
samodzielnie dobieranych przez agenta do potrzeb projektu.
Repozytorium: [rafal-strozyk/project-toolkit](https://github.com/rafal-strozyk/project-toolkit).
Toolkit służy do konfiguracji nowych projektów i uzupełniania istniejących.

## Dobór materiałów przez agenta

Agent rozpoznaje projekt, proponuje użytkownikowi zakres i kolejność pracy
oraz dobiera skille, referencje i narzędzia do poszczególnych partii.
Sposób rozpoznania, doboru, wdrożenia i wznowienia pracy opisuje
[przewodnik adopcji](ADOPTION-GUIDE.md). Poniższy katalog służy do wyboru
materiałów w ramach tej procedury.

## Katalog materiałów

| Skill                                                          | Kiedy używać                                | Wymagania i warianty                                                      | Konwencje                                                    |
| -------------------------------------------------------------- | ------------------------------------------- | ------------------------------------------------------------------------- | ------------------------------------------------------------ |
| [testing](skills/testing/SKILL.md)                             | Dobór i implementacja testów                | Podstawa niezależna od frameworka; warianty Vitest, Vue, MSW i Playwright | Organizacja tests/ do osobnego przyjęcia                     |
| [git](skills/git/SKILL.md)                                     | Przygotowanie zakresu i wiadomości commitów | Git; komendy kontroli odczytywane z projektu                              | Conventional Commits i ścisły plan commitowania do przyjęcia |
| [vue](skills/vue/SKILL.md)                                     | Komponenty i debugowanie Vue                | Vue 3; wariant TypeScript/Composition API                                 | Struktura katalogów, SFC i style do osobnego przyjęcia       |
| [api-contracts](skills/api-contracts/SKILL.md)                 | Kontrakty HTTP, błędy i mocki               | Niezależny od transportu                                                  | Operacje poza komponentami                                   |
| [axios](skills/axios/SKILL.md)                                 | Transport Axios 1.x                         | api-contracts; przykład wymaga Vue/Pinia                                  | Opcjonalne call + liczniki                                   |
| [orval](skills/orval/SKILL.md)                                 | Generowanie z OpenAPI                       | api-contracts i Axios                                                     | Klient i walidacja odpowiedzi przez Zod                      |
| [pinia](skills/pinia/SKILL.md)                                 | Współdzielony stan                          | Pinia/Vue; pełny import upstream                                          | Katalogi i sufiks Store                                      |
| [vue-composables](skills/vue-composables/SKILL.md)             | Reaktywna logika i lifecycle                | Vue; adaptable composable upstream                                        | useNazwa i jawne importy                                     |
| [vueuse](skills/vueuse/SKILL.md)                               | Dobór funkcji VueUse                        | VueUse; indeks i pełne referencje                                         | Jawne importy                                                |
| [tanstack-query](skills/tanstack-query/SKILL.md)               | Cache Vue Query v5                          | Vue Query v5, api-contracts                                               | Axios opcjonalny                                             |
| [typescript](skills/typescript/SKILL.md)                       | Typy, strict i granice danych               | TypeScript; Vue opcjonalne                                                | Utility i profil strict                                      |
| [pnpm](skills/pnpm/SKILL.md)                                   | Zależności i zabezpieczenia instalacji      | Pełny import pnpm                                                         | pnpm i profil bezpieczeństwa                                 |
| [code-quality](skills/code-quality/SKILL.md)                   | Lint, formatowanie, hooki i stałe JS/TS     | Opcjonalny profil Vue/Antfu/Prettier; wariant constants JS/TS             | Reguły, staged-only hook i constants/                        |
| [build-tooling](skills/build-tooling/SKILL.md)                 | Vite i środowiska                           | Pełny import Vite                                                         | Alias i jawna konfiguracja                                   |
| [ci](skills/ci/SKILL.md)                                       | Pipeline, joby i artefakty                  | GitHub Actions jako wariant                                               | Bramki i artefakt buildu                                     |
| [delivery](skills/delivery/SKILL.md)                           | Publikacja i smoke                          | ci; opcjonalny wariant Pages                                              | Sprawdzony artefakt i zakres publikacji                      |
| [routing](skills/routing/SKILL.md)                             | URL i Vue Router                            | Pełny import Router                                                       | Rozdział definicji i fabryki tras                            |
| [forms](skills/forms/SKILL.md)                                 | Formularze i walidacja                      | Wariant VeeValidate 4/Zod 3/shadcn                                        | Semantyka pól i submitu                                      |
| [tailwind](skills/tailwind/SKILL.md)                           | Utilities i theme v4                        | Samodzielny                                                               | Skala, tokeny, arbitralne wyjątki                            |
| [ui-system](skills/ui-system/SKILL.md)                         | Komponenty i dostępność                     | vue i shadcn; Vercel opcjonalny                                           | Helpery i registry                                           |
| [feature-context](skills/feature-context/SKILL.md)             | Reguły produktu i decyzje                   | Samodzielny                                                               | Lokalny skill funkcji i punkt wznowienia                     |
| [knowledge-maintenance](skills/knowledge-maintenance/SKILL.md) | Indeksy i pochodzenie wiedzy                | Samodzielny                                                               | Model kopii i aktualizacji                                   |
| [migration](skills/migration/SKILL.md)                         | Migracja i porównania wyglądu               | Tailwind dla B; Playwright dla wariantu porównań pikseli                  | A/B do przyjęcia; konfigurowalny przykład źródło–A–B         |

Czytaj wybrane wejście, potem tylko referencje potrzebne do zadania.
Zależności importów i dostępne tematy czytania określa [katalog](catalog.json).
Pole `conventions` wskazuje dodatkowe pliki z konwencjami. Przy pustej liście
sprawdź konwencje opisane bezpośrednio w `SKILL.md`.
Wybór obejmuje również przechodnie `requiredSkills` z katalogu.
Jednostką kopiowania w pilotażu jest cały katalog skilla ze wszystkimi
referencjami oraz pełne katalogi importów z `requiredUpstream` i sumy `variants`.
`variants` wybiera temat do czytania, nie umożliwia jeszcze kopiowania pojedynczego
wariantu. Dla testing komplet obejmuje dwa importy, dla vue dwa, dla git żaden.
Nie ma selektora wyliczającego mniejszy zestaw plików z zachowaniem linków.
`optionalUpstream` to dodatkowe materiały do świadomego wyboru, poza wymaganym
zestawem. Nie włączaj ich automatycznie; pełna biblioteka może zachowywać ich
snapshoty i sprawdzać integralność niezależnie od wyboru projektu.
Importy są snapshotami, nie potwierdzeniem zgodności z każdą wersją narzędzia.
Nie instaluj bibliotek przez sam wybór skilla.

## Wybór do projektu

Projekt zapisuje wybrany zestaw z jednej rewizji biblioteki wraz z wymaganymi
referencjami i importami, a lokalne ustawienia utrzymuje osobno. Źródłem przypięcia jest pełny SHA commita obejmującego wybrany zestaw.
Sposób pobrania paczki i zakres kopiowania opisuje [przewodnik adopcji](ADOPTION-GUIDE.md#pobierz-toolkit-i-wybierz-pliki-do-importu).
[Szablon decyzji projektu](templates/project-decisions.md) pomaga opisać wybór;
projekt może dostosować go do własnych decyzji.

## Rozwój biblioteki

Od wyboru propozycji po przegląd i scalenie zmian prowadzi
[przewodnik rozwoju biblioteki](https://github.com/rafal-strozyk/project-toolkit/blob/main/DEVELOPMENT-WORKFLOW.md).

## Sprawdzenie

[Wersje testowane przez toolkit](tested-versions.json) obejmują biblioteki
i narzędzia deklarowane przez projekty w repozytorium. `pnpm check:versions`
porównuje rozwiązane wersje we wszystkich lockfile’ach w checkoutcie Git,
również gdy dany pakiet występuje jako zależność pośrednia. Wyjątki są
przypisane do konkretnego lockfile’a i dotyczą wyłącznie zależności
pośrednich. Orval używa też Zod 4, a przykład deklaruje Zod 3.

Przy zmianie wspólnej wersji zaktualizuj listę i lockfile’e projektów, które
używają pakietu, a potem uruchom kontrolę wersji i właściwe próby.

Z korzenia repozytorium, z Node i pnpm wskazanymi w [package.json](package.json),
uruchom `pnpm install --frozen-lockfile`, a następnie:

- `pnpm format:check` sprawdza formatowanie własnych dokumentów Markdown.
- `pnpm lint:markdown` sprawdza kod w blokach Markdown według reguł profilu Vue.
- `pnpm lint:code` sprawdza pliki JS, TS i Vue w skryptach, zasobach i projektach próbnych.
- `pnpm validate:skills` sprawdza strukturę i integralność kompendium, w tym wymagane pola katalogu.
  Sprawdza też ścieżki lokalnych linków w dokumentach Markdown w korzeniu repozytorium.
  W linkach do Markdown sprawdza też fragmenty `#kotwica`, w tym odnośniki
  do bieżącego dokumentu, jednoliniowe nagłówki ATX i Setext oraz jawne kotwice
  HTML `<a name="…">` lub `<a id="…">`. Reguły tworzenia identyfikatorów
  opierają się na [dokumentacji GitHub](https://docs.github.com/en/get-started/writing-on-github/getting-started-with-writing-and-formatting-on-github/basic-writing-and-formatting-syntax#section-links).
  Kontrola obsługuje zwykłe linki inline i typowe formatowanie nagłówków.
- `pnpm test:validator` uruchamia wbudowane testy Node na osobnych kopiach
  kompendium i sprawdza kody wyjścia oraz komunikaty walidatora.

Do poprawek służą `pnpm format:write`, `pnpm lint:markdown:fix` i `pnpm lint:code:fix`.
Snapshoty w `upstream/` podlegają sprawdzeniu integralności.

`pnpm check:types` sprawdza typy skryptów, zasobów i wybranych bloków TS/Vue
w Markdownie. Kod bloków jest pobierany z dokumentacji. Przykład Axios–Pinia
korzysta z modułów toolkitu, a formularz Vue ma lokalne komponenty testowe
odwzorowujące publiczne typy użytych pól. Przykłady importów opisujące
hipotetyczne drzewo projektu mają kontekst w [referencji struktury](skills/vue/references/structure.md).
Kontrola działa po instalacji zależności toolkitu, bez uruchamiania Chromium.

Instalacja w kopii Git aktywuje pre-commit Husky. Hook uruchamia
`pnpm lint:staged` i zapisuje poprawki ESLinta dla plików JS/TS/Vue oraz
Prettiera i ESLinta dla Markdowna dodanego do indeksu. Przy częściowym
stagingu lint-staged przywraca fragmenty spoza indeksu po kontroli.

[GitHub Actions](.github/workflows/ci.yml) uruchamia trzy niezależne joby
dla pull requestów i zmian na `main`. Każdy ma własny checkout i instaluje
zależności z `--frozen-lockfile` na Node 26.13.1 i pnpm z `package.json`.

- **Quality** sprawdza formatowanie, lint i typy.
- **Integrity** sprawdza bieżący checkout i uruchamia testy walidatora.
- **Examples** uruchamia cztery projekty próbne. Podsumowanie pokazuje statusy,
  liczniki oraz rozwijane listy plików i przypadków. Po błędzie wskazuje etap,
  który się zatrzymał, i oznacza dalsze próby jako nieuruchomione.

`node scripts/validate-skills.mjs` sprawdza wejścia, indeks, lokalne linki
i kotwice Markdown oraz integralność importów. Działa bez instalowania zależności.
Odnośniki zewnętrzne i aktualność API wymagają osobnej weryfikacji.

## Próby w `evaluations/`

Z korzenia toolkitu po instalacji zależności uruchom `pnpm check:examples`.
Polecenie instaluje zależności z lockfile w izolowanych kopiach projektów,
sprawdza typy i uruchamia testy. Próba `vue-quality` sprawdza także lint,
formatowanie i build. Każdą próbę można uruchomić osobno, np.
`pnpm check:examples request-tracking`.

- [`constants`](evaluations/constants/) sprawdza współdzielone stałe i zamrażanie danych.
- [`request-tracking`](evaluations/request-tracking/) sprawdza śledzenie żądań Axios w Pinia.
- [`vue-catalog`](evaluations/vue-catalog/README.md) pokazuje zastosowanie skilli Vue, testing i Git.
- [`vue-quality`](evaluations/vue-quality/README.md) sprawdza adopcję profilu jakości Vue.
- Osobna [próba porównań wizualnych](skills/migration/references/visual-comparison-validation.md#powtarzalna-próba-lokalna)
  korzysta z Chromium i lokalnego fontu WOFF2 wskazanego przez uruchamiającego.

## Pochodzenie i zakres wydania

Własne materiały toolkitu, w tym skille, dokumentacja, szablony, konfiguracje,
przykłady i skrypty, są udostępniane na [licencji MIT](LICENSE).
Snapshoty w `upstream/` zachowują licencje i autorstwo wskazane
w [manifeście](upstream/manifest.json).

Archiwum dystrybucyjne przygotowane przez `git archive` zawiera skille,
snapshoty upstream, szablony, przykłady, próby i narzędzia walidacji.
TODO i instrukcje utrzymania pozostają w repozytorium rozwojowym,
podobnie jak skrypt próby wydania `scripts/check-release-import.py`.
Wykluczenia określa `.gitattributes`. Konfiguracje i narzędzia opisanych wyżej
kontroli oraz projekty próbne pozostają w paczce, aby można było je uruchomić.
Import można sprawdzić względem przypiętego commita lokalnego
checkoutu Git albo rozpakowanego wydania i zaufanego manifestu sum plików.
[Weryfikacja importu](templates/toolkit-import.md)

Jeśli masz oryginalny ZIP, warto dodatkowo przed rozpakowaniem porównać jego
SHA-256 z sumą tego samego załącznika z oficjalnego GitHub Release.
Potem sprawdź rozpakowane pliki względem manifestu sum z tego wydania.
Są to osobne kontrole: całego archiwum oraz jego rozpakowanej zawartości.
Oczekiwaną sumę ZIP-a i manifest pobieraj z zaufanego oficjalnego źródła.
