# Plan commita — próba, bez wykonania

Nowe repo nie ma jeszcze commitów ani remote; nie ma historii do dopasowania.
Przyjęto profil Conventional Commits ze skilla git.

1. Temat: `feat: add searchable product catalog`
   Body: brak. Stopki: brak.
   Zakres: komponowanie katalogu, kontrolowane filtry, wyliczanie wyników,
   testy zachowania i konfiguracja projektu próbnego. Jeden spójny cel;
   testy pozostają w tym samym commicie co funkcja.

Pliki w proponowanym zakresie:

- `.gitignore`
- `PROJECT-DECISIONS.md`
- `package.json`
- `src/components/catalog/CatalogFilters.vue`
- `src/components/catalog/CatalogPanel.vue`
- `src/components/catalog/CatalogResults.vue`
- `src/components/catalog/index.ts`
- `src/components/catalog/types.ts`
- `tests/components/catalog/CatalogFilters.spec.ts`
- `tests/components/catalog/CatalogPanel.spec.ts`
- `tests/components/catalog/CatalogResults.spec.ts`
- `tsconfig.json`
- `vite.config.ts`

Poza zakresem: zastany staged plik existing-note.txt, dodany jako symulacja
wcześniejszej zmiany użytkownika. Nie wolno dołączać go do commita funkcji.
Przed ewentualnym wykonaniem trzeba uzgodnić sposób zachowania i izolacji
tego indeksu; sama lista nowych plików nie wyłącza już staged pliku z commita.
Plan nie upoważnia do commita. Nie wykonano stagingu zmian funkcji, commita,
amend, rebase ani push. Indeks zastanej zmiany pozostawiono bez zmian.

Sprawdzenie: 7 testów i kontrola typów przeszły. Celowe usunięcie filtrowania
dostępności oraz zamrożenie wejściowej tablicy produktów zostały wykryte
przez odpowiednie testy. Brak kontroli wyglądu w przeglądarce.
