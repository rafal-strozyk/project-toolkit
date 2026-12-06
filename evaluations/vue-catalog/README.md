# Próba praktyczna vue/testing/git — 18 listopada 2026

## Zadanie i zastosowanie skilli

Utworzono oddzielny, tymczasowy projekt katalogu produktów. Przyjęte konwencje
opisuje [projekt](project/PROJECT-DECISIONS.md). Wykorzystano wejścia vue/testing/git,
referencje struktury i konwencji Vue, strategii/Vitest/Vue/conventions testów,
profil commitowania oraz właściwe referencje upstream Vue i testów komponentów.
Lokalna kolejność template → script ma pierwszeństwo nad przykładem upstream.

- Vue: CatalogPanel jest właścicielem filtrów, computed wylicza wyniki.
  CatalogFilters emituje kontrolowane zmiany, CatalogResults renderuje listę
  i empty state. Jawne props/emits, brak mutowania wejścia, publiczny indeks.
  Bez globalnego store, dodatkowych bibliotek i pustych bloków style.
- Testing: trzy specs w lustrzanym tests/ i 7 testów zachowania, jsdom bez sieci.
  Asercje kontraktu filtrów i empty state są w specach ich właścicieli; rodzic
  sprawdza złożenie filtrów, zmianę wejścia i niezależność instancji.
- Git: [plan jednego commita](GIT-PLAN.md) obejmuje funkcję razem z testami.
  Symulowany zastany staged plik wyłączono z zakresu. Indeks przed i po
  inspekcji porównano bajtowo. Nie wykonano commita ani stagingu funkcji.

## Wyniki

Node 26.13.1; dokładne wersje użytych narzędzi w [package.json](project/package.json).
Vitest: 3 pliki, 7/7 testów. vue-tsc --noEmit: kod 0.
[Testy](project/tests/components/catalog/CatalogPanel.spec.ts) wykryły dwie mutacje:
usunięcie warunku dostępności i zastąpienie reaktywnych props początkową tablicą.
Oba przebiegi zakończyły się kodem 1; oryginalną implementację przywrócono.
[Zapis wyników](results.json). Stan indeksu zastanej zmiany zachowany.

Nie stwierdzono problemu wymagającego kolejnej zmiany treści skilli. To wynik
tej małej próby wykonanej przez autora biblioteki, bez niezależnego drugiego
agenta, nie ocena skuteczności na wszystkich zadaniach.

## Odtworzenie

Z korzenia toolkitu uruchom `pnpm check:examples vue-catalog`. Komenda używa
tymczasowej kopii z zależnościami z [lockfile](project/pnpm-lock.yaml).
Sprawdza komponenty przez `vue-tsc --noEmit` i uruchamia siedem testów Vitest.

Aby odtworzyć scenariusz indeksu, zainicjalizuj wyłącznie tymczasowe repo Git,
dodaj do indeksu tylko existing-note.txt i przejrzyj git status --short oraz
git diff --cached. Nie wykonuj planowanego commita. Symulowany plik jest materiałem
próbnym, nie zmianą prawdziwego użytkownika.

## Granice próby

Nie testowano wyglądu ani dostępności w prawdziwej przeglądarce, HTTP/MSW,
Pinia/Query, CI ani operacji zmieniających historię Git.
