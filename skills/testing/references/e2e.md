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
