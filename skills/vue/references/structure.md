# Nasza konwencja struktury Vue

Stosuj po przyjęciu przez projekt. Przykładowe ścieżki nie opisują istniejącej aplikacji.

## Podział odpowiedzialności

- `src/views/` zawiera komponenty całych stron, składające moduły i komponenty
  wspólne. Widoki mogą leżeć bezpośrednio w tym katalogu, bez własnych folderów
  i bez zbiorczego `index.ts`. Wspólne layouty dodawaj wraz z potrzebnymi ekranami.
- Gdy projekt wybrał Vue Router, zastosuj
  [konwencję plików routera](../../routing/SKILL.md).
- `src/modules/<nazwa-widoku-lub-sekcji>/` grupuje komponenty konkretnego widoku
  lub większej sekcji. Główne komponenty sekcji leżą bezpośrednio w module,
  a ich wewnętrzne elementy w jego `components/`.
- `src/components/` zawiera komponenty wspólne, zawsze pogrupowane w katalogach,
  np. `user-avatar/UserAvatar.vue`. Nie dodawaj plików `.vue` bezpośrednio
  w `src/components/`. Jeśli projekt używa shadcn, jego komponenty są w `src/components/ui/<nazwa>/`.
- Store'y, composables, API, schematy, typy, stałe i utility mają niezależne katalogi
  `src/stores/`, `src/composables/`, `src/api/`, `src/schemas/`, `src/types/`, `src/constants/`
  i `src/utils/`. Nazywaj je według danych lub odpowiedzialności; nie zamykaj
  ich w module tylko dlatego, że początkowo korzysta z nich jeden widok.
- Prosta logika komponentu może pozostać w nim. Podkatalogi twórz dopiero,
  gdy pojawi się potrzebny kod. Nie twórz pustych modułów ani katalogów na zapas.
- Katalogi modułów i grup komponentów nazywaj w `kebab-case`, pliki komponentów
  i widoków w `PascalCase`. Nazewnictwo utility opisuje
  [konwencja JS i TS](../../code-quality/SKILL.md#pliki-utility-js-i-ts).
- Jeśli projekt przyjął konwencję lustrzanego tests/, testy odwzorowują `src/` w głównym `tests/`, np.
  `src/modules/listings/ListingsResults.vue` →
  `tests/modules/listings/ListingsResults.spec.ts`.

## Indeksy i granice importów

- Każdy katalog grupujący komponenty ma `index.ts`: katalog wspólnego komponentu,
  moduł oraz jego wewnętrzny katalog `components/`.
- Indeks zawiera jawne, nazwane eksporty komponentów przeznaczonych dla odbiorców
  tego katalogu, np. `export { default as UserAvatar } from './UserAvatar.vue'`.
- Zewnętrzny `modules/<nazwa>/index.ts` eksportuje tylko publiczne komponenty
  modułu. Nie re-eksportuj jego wewnętrznego `components/index.ts`.
- Wewnętrzny `components/index.ts` udostępnia pomocnicze komponenty pozostałym
  plikom modułu. Inne moduły i widoki korzystają wyłącznie z publicznego indeksu
  modułu, bez importowania jego wewnętrznych komponentów.
- Przy korzystaniu z katalogu komponentów importuj z jego indeksu, pomijając
  `/index.ts` w ścieżce. Między plikami w tym samym katalogu stosuj bezpośrednie
  importy względne. Komponent nie importuje z indeksu eksportującego jego samego;
  ogranicza to ryzyko cyklicznych zależności.
- Nie twórz zbiorczego `src/components/index.ts` ani `src/modules/index.ts`.
  Indeksy nie są obowiązkowe dla widoków, store'ów, composables, API, schematów,
  typów, stałych i utility; importuj konkretne pliki.

## Atomowość i granularność

Preferuj dzielenie komponentów na mniejsze elementy, gdy da się wyodrębnić
spójne zadania lub części interfejsu. Wydzielaj je już przy implementacji;
nie czekaj na ponowne użycie ani przekroczenie określonej liczby linii.
Każda część ma własną odpowiedzialność i jawny kontrakt props/emits/slotów.
Komponent nadrzędny składa części i koordynuje wspólny stan; nie duplikuj tego
stanu w dzieciach. Sama pojedyncza etykieta lub wrapper bez odrębnego zadania
nie wymaga nowego komponentu.

Przykład: paginacja z nawigacją, polem przejścia do strony i wyborem rozmiaru
strony składa się z trzech komponentów:

- `Pagination.vue` — składa nawigację i selektor rozmiaru, koordynuje aktualną
  stronę i rozmiar strony oraz udostępnia kontrakt dla odbiorcy.
- `PaginationNavigation.vue` — przyciski nawigacji i pole „przejdź do strony”.
- `PaginationSizeSelection.vue` — wybór liczby elementów na stronie.

Wszystkie trzy mogą leżeć w `src/components/pagination/`. Publiczny `index.ts`
eksportuje `Pagination`; pozostałe części eksportuj tylko wtedy, gdy mają być
używane również poza tym katalogiem. `Pagination.vue` importuje rodzeństwo
bezpośrednio z plików `.vue`, zgodnie z zasadami importów powyżej.
Nazwy są przykładowe; istotny jest podział odpowiedzialności. Nie wymaga to
wprowadzania katalogów `atoms/`, `molecules/` ani `organisms/`.

Przy implementacji i review sprawdź, czy nawigacja, filtry, formularze, listy
lub inne samodzielne części nie zostały połączone w jeden duży komponent.
Wydzielaj części należące do zmienianego zakresu, bez przebudowy niepowiązanego UI.

## Przykład struktury

Nazwy poniżej ilustrują konwencję; nie definiują wymagań produktu.

```text
src/
  views/
    ListingsView.vue
    ProfileView.vue
  components/
    pagination/
      Pagination.vue
      PaginationNavigation.vue
      PaginationSizeSelection.vue
      index.ts
    user-avatar/
      UserAvatar.vue
      UserAvatarFallback.vue
      index.ts
    ui/
      button/
        Button.vue
        index.ts
  modules/
    listings/
      ListingsFilters.vue
      ListingsResults.vue
      components/
        ListingsSort.vue
        ListingsEmptyState.vue
        index.ts
      index.ts
  router/
    index.ts
    routes.ts
  stores/
    session.ts
  composables/
    usePagination.ts
  api/
    listings.ts
  schemas/
    profile.ts
  types/
    listing.ts
    user.ts
  constants/
    httpStatus.ts
  utils/
    cn.ts
    formatPrice.ts
  assets/
    main.css
  App.vue
  main.ts
```

Poniższe importy odnoszą się do pokazanego drzewa przykładowego projektu.
Ich rozwiązywanie wymaga aliasu `@/` wskazującego na `src/`, wymienionych
komponentów SFC i eksportów w odpowiednich plikach `index.ts`.

Widok importuje publiczne komponenty:

```ts
import { UserAvatar } from '@/components/user-avatar'
import { ListingsFilters, ListingsResults } from '@/modules/listings'
```

`ListingsResults.vue` korzysta z wewnętrznego katalogu przez jego indeks:

```ts
import { ListingsEmptyState, ListingsSort } from './components'
```

Jeśli `UserAvatar.vue` potrzebuje `UserAvatarFallback.vue` z tego samego katalogu,
importuje go bezpośrednio:

```ts
import UserAvatarFallback from './UserAvatarFallback.vue'
```
