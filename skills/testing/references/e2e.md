# Wariant Playwright

Używaj runnera @playwright/test i jego oczekiwań. Dobierz testowanie dev,
zbudowanego artefaktu lub wdrożenia do celu; nie przedstawiaj testu dev jako testu
produkcyjnego buildu. Przeglądarka musi odpowiadać wersji runnera. Komendy,
webServer, port, locale, timezone, viewporty i retry odczytuj z projektu.

Korzystaj z izolowanych kontekstów i semantycznych locatorów. Nie współdziel sesji
ani mutowalnych danych. Oczekiwania na stan zastępują sleep. Timezone nie zamraża
czasu. Zachowuj raporty i trace po awarii; artefakty i summary nie mogą maskować
błędu testów. Polityka przechowywania zrzutów jest decyzją projektu.

Gdy projekt używa MSW w przeglądarce, uwzględnij Service Workera. Nie nakładaj
równocześnie page.route/context.route na te same endpointy obsługiwane przez MSW.
Request wykonany poza stroną nie korzysta z jej Workera. Reset scenariusza wykonuj
w kontekście właściwej strony i według istniejącego kontraktu mocków.

Weryfikuj API zgodne z wersją w https://playwright.dev/docs/test-configuration
oraz https://playwright.dev/docs/network.

## Wybór obszaru i migracja

[Układ według obszarów](conventions.md#testy-e2e) jest konwencją do przyjęcia
przez projekt. Playwright wybiera pliki zgodnie z konfiguracją. Dla nazw
`*.e2e.ts` sprawdź, czy `testDir` obejmuje katalog testów, a `testMatch`
uwzględnia podkatalogi, np. przez `**/*.e2e.ts`.

W projekcie z pnpm sprawdź wybór katalogu, a potem uruchom jego scenariusze.
[Filtr CLI](https://playwright.dev/docs/test-cli) jest wyrażeniem regularnym
dopasowywanym do ścieżki pliku. Końcowy ukośnik odróżnia katalog od innych
nazw z tym samym początkiem.

```sh
pnpm exec playwright test tests/e2e/catalog/ --list
pnpm exec playwright test tests/e2e/catalog/
```

Jeśli projekt zdecydował o migracji istniejących testów, wykonaj kolejne kroki.

1. Zapisz wynik `pnpm exec playwright test --list` dla całego zestawu.
   Zanotuj profile (`projects`), pliki i pełne nazwy scenariuszy.
   Zapisz również wyniki poleceń z filtrami używanymi lokalnie i w CI,
   dodając do nich opcję `--list`.
2. Po przeniesieniu popraw importy, ścieżki zasobów i odwołania do wzorców
   wizualnych. Sprawdź `snapshotPathTemplate` i przenieś dotychczasowe wzorce,
   jeśli ich położenie zależy od ścieżki testu.
3. Przejrzyj `testDir`, `testMatch`, `testIgnore` oraz filtry w profilach,
   skryptach i CI. Powtórz pełne `--list` i porównaj scenariusze w każdym
   profilu z uwzględnieniem zmiany nazw plików. Wyjaśnij braki, duplikaty
   i zmiany przypisania przed kontynuacją. Helpery powinny pozostać poza listą.
   Powtórz również polecenia z filtrami używanymi lokalnie i w CI z opcją
   `--list`. Porównaj wybrane scenariusze i profile przed migracją i po niej.
4. Uruchom przeniesione testy, w tym porównania wizualne z dotychczasowymi
   wzorcami. Sama lista nie sprawdza odczytu zasobów podczas testu.
