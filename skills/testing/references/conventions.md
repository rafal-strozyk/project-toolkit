# Nasza konwencja organizacji testów

Zachowaj przyjętą strukturę projektu. Jeśli projekt nie ma ustalonego układu,
zaproponuj poniższe zasady. Stosuj je w zakresie jawnie przyjętym przez projekt.

## Testy jednostkowe

Testy jednostkowe w tests/ odwzorowują src/, np. src/utils/formatPrice.ts →
tests/utils/formatPrice.spec.ts. Nie umieszczaj ich obok źródeł. Główne
`describe` zawiera nazwę pliku z rozszerzeniem. Opis zachowania należy do `it`.

W module z kilkoma testowanymi funkcjami grupuj przypadki w zagnieżdżonych
`describe` nazwanych jak funkcje. Na przykład pod `describe('date.js', ...)`
użyj `describe('toDateTimeISO', ...)` i `describe('toPolishLocaleDate', ...)`.
Dla jednej funkcji przypadki mogą być bezpośrednio w głównym `describe`.

## Testy E2E

Grupuj scenariusze według funkcji dostępnych użytkownikowi. Jeden cel może
obejmować kilka komponentów, dlatego w `tests/e2e/<obszar>/<temat>.e2e.ts`
wybierz obszar według celu scenariusza. Przykładowo filtrowanie katalogu
pozostaje w `catalog/filters.e2e.ts`, nawet gdy wymaga otwarcia wspólnego dialogu.

```text
tests/e2e/
├── account/
│   └── dialog.e2e.ts
├── catalog/
│   ├── filters.e2e.ts
│   └── map.e2e.ts
├── helpers/
│   └── addPhotos.ts
└── visual/
    └── catalog-ab.e2e.ts
```

Twórz katalogi w miarę potrzeb. Operacje wspólne dla kilku obszarów umieszczaj
w `helpers/` bez rozszerzenia testowego. Osobne porównania wizualne możesz
wydzielić do `visual/`. Raporty wizualne zbieraj oddzielnie od funkcjonalnych.
Zobacz [wybór obszaru i migrację w Playwright](e2e.md).

## Konfiguracja i importy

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
