# Nasza konwencja organizacji testów

Jeśli projekt nie ma jeszcze ustalonej struktury testów, domyślnie zaproponuj
lustrzany układ `tests/` względem `src/`. W istniejącym projekcie zachowaj
przyjętą strukturę. Konwencja obowiązuje po jawnym przyjęciu przez projekt.

Testy jednostkowe w tests/ odwzorowują src/, np. src/utils/formatPrice.ts →
tests/utils/formatPrice.spec.ts. Nie umieszczaj ich obok źródeł. Główne
`describe` zawiera nazwę pliku z rozszerzeniem. Opis zachowania należy do `it`.

W module z kilkoma testowanymi funkcjami grupuj przypadki w zagnieżdżonych
`describe` nazwanych jak funkcje. Na przykład pod `describe('date.js', ...)`
użyj `describe('toDateTimeISO', ...)` i `describe('toPolishLocaleDate', ...)`.
Dla jednej funkcji przypadki mogą być bezpośrednio w głównym `describe`.

E2E w tests/e2e/ mają rozszerzenie .e2e.ts i opisują cele użytkownika.
Raporty wizualne zbieraj oddzielnie od testów funkcjonalnych.

Po przyjęciu dopasuj globy runnerów i typecheck tak, by każdy spec był zbierany
raz przez właściwy runner. Alias importów i komendy wynikają z projektu.

Jeśli projekt przyjął lustrzany układ `tests/`, rozważ alias `@tests` wskazujący
na `tests/`. Reguły korzystania z importów w `tests/` powinny być takie same jak
w `src/`: zachowaj tę samą preferencję dla importów względnych i aliasu `@`, a
`@tests` traktuj jako analogiczny alias dla kodu testowego. Stosuj go zgodnie z
tą samą zasadą do helperów, fixture'ów, mocków i setupu testowego. Alias musi być
skonfigurowany spójnie w runnerze, bundlerze i typechecku (np. w
`vitest.config.ts`, `vite.config.ts` oraz `tsconfig.json`, jeśli projekt używa
TypeScriptu). Nie dodawaj `@tests` tylko po to, by wprowadzić odmienną politykę
importów w testach.

Konfigurację testów trzymaj w `vite.config.ts`, gdy Vitest korzysta z tego samego
pluginu, aliasów, środowiska i prostych globów co aplikacja. Wydziel osobny
`vitest.config.ts`, gdy testy mają niezależne środowiska lub projekty, odmienne
globy albo exclude, osobny setup, coverage, pool/worker settings, konfigurację
browser/E2E lub gdy wspólna konfiguracja Vite staje się nieczytelna. Przy
wydzieleniu zachowaj tylko potrzebne wspólne elementy i sprawdź, czy aliasy oraz
pluginy są nadal dziedziczone albo jawnie skonfigurowane.
