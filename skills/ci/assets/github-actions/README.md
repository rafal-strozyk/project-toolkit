# Przykład jednego workflow — quality, build i E2E

Katalog zawiera drzewo .github/ i skrypt summary do skopiowania po przeglądzie.
Przykład zawiera trzy joby: quality, build i E2E. Workflow leży w assets
i wymaga skopiowania do .github/ odbiorcy po porównaniu konfiguracji.

Wariant wymaga: pnpm check, build, build:demo i test:e2e:ci, .nvmrc, packageManager,
lockfile i istniejącego Playwrighta. Wariant używa buildu demo jako artefaktu E2E.
Sprawdź w projekcie dostępność tych komend i zgodność formatu raportów.
Helper summary wymaga Zod 3;
Node musi wspierać wykonywanie tego TypeScript. Nie instaluj paczek z opisu bez potrzeby.

Quality i build działają równolegle; e2e czeka na build i pobiera demo-dist
tego SHA. Testowany jest artefakt przez istniejącą komendę, nie drugi build.
Raporty mają osobną nazwę, ścieżki i warunki działania po błędzie. Summary nie
zmienia kodu zakończenia testów. Zachowaj reportery Playwright wymagane przez helper.

Helper sprawdzono lokalnie na raporcie JSON z Playwright 1.65.0. Dopisał
tabelę z jednym zaliczonym, jednym nieudanym, jednym flaky i jednym
pominiętym testem. Brak każdej z trzech zmiennych konfiguracji osobno
powodował błąd z kodem 1 i zachowywał istniejące podsumowanie.

Wersje i SHA akcji są snapshotem. Sprawdź ich wsparcie przy adopcji. pnpm
przygotowuje cache, ale instalacja frozen-lockfile nadal jest wykonywana.
Nie przeniesiono allowBuilds ani zgód skryptów. Nazwa zawierająca SHA jest
rozpatrywana w obrębie konkretnego run; między runami potrzebna jest dodatkowa
identyfikacja. Wartości runnera, timeout, retencji i concurrency są do przeglądu.

Przed włączeniem porównaj wszystkie ścieżki, sekrety, uprawnienia i istniejącą
konfigurację. Przykład nie definiuje docelowego kontraktu aplikacji, nie zawiera
instalatora i nie jest potwierdzony osobnym uruchomieniem w GitHub Actions.
