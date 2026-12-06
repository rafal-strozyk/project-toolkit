# Nasze konwencje Vue

To zestaw do świadomego przyjęcia, nie wymogi Vue. Projekt może przyjąć tylko
określone części i zapisać odstępstwa.

## Domyślna propozycja stylowania nowego projektu Vue

Propozycję Tailwind + scoped SCSS, podział ich zadań i warunki przyjęcia opisuje
[domyślny stos projektu Vue](project-defaults.md#domyślny-podział-stylowania).
Poniższe konwencje określają sposób pracy po przyjęciu właściwego zakresu.

## Konwencje do przyjęcia

- Composition API, script setup lang="ts" i jawne importy.
- Kolejność bloków SFC: template → script → style. Bez pustych bloków; jeśli są
  script i script setup, oba po template i przed style. Jeśli projekt przyjął tę
  konwencję, konfiguracja vue/block-order powinna ją odzwierciedlać. Nie przepisuj
  importowanych snapshotów pokazujących inną kolejność.
- Style własne należą do komponentu jako scoped SCSS, jeśli projekt używa Sass.
  Rodzic odpowiada za układ, dziecko za swój wygląd. deep wymaga świadomej potrzeby.
  Globalne arkusze zawierają fonty, tokeny, reset i wspólne zasady dostępności,
  nie reguły poszczególnych ekranów. Nie dodawaj pustego style, gdy nie jest
  potrzebny. Wspólny SCSS wydzielaj według odpowiedzialności; nie przenoś całego
  ekranu do jednego importowanego arkusza. Po zmianie zakresu styli porównaj wygląd.
- Przy przyjęciu Tailwinda preferujemy standardowe utilities, theme dla świadomych
  decyzji marki, a wartości arbitralne i SCSS dla uzasadnionych wyjątków.
  Nie oznacza to obowiązku instalacji Tailwinda lub Sass.

Procedura migracji i dopuszczalne różnice wizualne wynikają z konkretnego zadania;
przyjęcie tych konwencji nie ustanawia procedury A/B ani zgody na redesign.
