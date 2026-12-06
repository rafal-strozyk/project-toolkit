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
