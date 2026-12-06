# Domyślna propozycja stosu nowego projektu Vue

To nasze rekomendacje przyjęte przez użytkownika, nie wymogi Vue i nie lista
pakietów do automatycznej instalacji. Agent sam rozpoznaje zadanie i przedstawia
krótką propozycję podstawy oraz uzasadnionych dodatków. Użytkownik nie musi
przeglądać całej biblioteki. W istniejącym projekcie pierwszeństwo mają jego
technologie, konfiguracja i wcześniej przyjęte zasady.

## Proponowana podstawa

| Obszar          | Domyślnie proponuj                                          | Materiały do dobrania           |
| --------------- | ----------------------------------------------------------- | ------------------------------- |
| Komponenty      | Vue 3, Composition API, script setup                        | vue i jego konwencje            |
| Typowanie/build | TypeScript strict, vue-tsc i Vite                           | typescript, build-tooling       |
| Zależności      | pnpm, przypięcia narzędzi i polityka bezpiecznej instalacji | pnpm                            |
| Style           | Tailwind i scoped SCSS według podziału poniżej              | tailwind i konwencje Vue        |
| Jakość          | ESLint Antfu i Prettier z podziałem bloków SFC              | code-quality                    |
| Hooki           | Husky i lint-staged dla staged plików                       | code-quality, git               |
| Testy           | Vitest i Vue Test Utils                                     | testing z wariantami Vitest/Vue |

Nie narzucaj zestawu nowemu projektowi spoza Vue. Dobór architektury, wymagań SEO,
SPA/SSR i hostingu pozostaje osobną decyzją wynikającą z produktu. Wybór Vite
dotyczy narzędzia buildu. Wymagania produktu decydują o sposobie renderowania. Środowiska testowe, setup sieci i zakres E2E dobierz do
faktycznych zależności testów, nie dodawaj wszystkiego do każdego speca.

Domyślny profil Vue obejmuje alias `@` wskazujący na `src/`. Skonfiguruj go
w Vite oraz w TypeScript, jeśli projekt go używa. W istniejącym projekcie
zachowaj przyjęty alias i układ plików.
Patrz [konwencja utility JS/TS](../../code-quality/SKILL.md#pliki-utility-js-i-ts)
i [kontrola typów](../../typescript/SKILL.md).

## Domyślny podział stylowania

Tailwind służy przede wszystkim do layoutu, odstępów, typografii, responsywności
i stanów. Preferuj jego standardową skalę. Scoped SCSS uzupełnia uzasadnione
wyjątki, np. złożone selektory lub dekoracje. Integracja Tailwinda pozostaje
w osobnym CSS, bez przepuszczania dyrektyw przez Sass. Szczegółowe
[konwencje](conventions.md) określają odpowiedzialność styli i globalne podstawy.

Przed wdrożeniem przedstaw zależności i konfigurację; dobierz kompilator Sass
oraz wersje do narzędzi i polityki odbiorcy. Propozycja nie oznacza automatycznej
instalacji. W istniejącym projekcie zmiana sposobu stylowania wymaga uzgodnienia,
chyba że wcześniejsze polecenie już obejmuje ten zakres.

## Dodatki dobierane według potrzeby

| Potrzeba                     | Preferowana propozycja                           | Warunek doboru                                                                        |
| ---------------------------- | ------------------------------------------------ | ------------------------------------------------------------------------------------- |
| Nawigacja między widokami    | Vue Router                                       | Gdy aplikacja potrzebuje routingu i uzgodnionego kontraktu URL                        |
| Komunikacja HTTP             | Axios                                            | Gdy jest transport HTTP; zachowaj istniejący wybór i publiczne kontrakty klienta      |
| Współdzielony stan aplikacji | Pinia                                            | Gdy stan ma wielu właścicieli/odbiorców; stan lokalny zostaje lokalny                 |
| Gotowe composables           | VueUse                                           | Najpierw sprawdź potrzebną funkcję, jej kontrakt i wersję                             |
| Interaktywne komponenty UI   | shadcn-vue / Reka UI                             | Gdy produkt potrzebuje takich komponentów; domyślny wygląd nie zastępuje projektu     |
| Walidacja danych/formularzy  | Zod; dla formularzy VeeValidate i zgodny adapter | Gdy potrzebna jest walidacja runtime lub obsługa formularza; sprawdź zgodność majorów |
| Mockowanie HTTP              | MSW                                              | Gdy przebieg lub test wymaga kontrolowanego transportu, nie dla czystej logiki        |
| E2E i porównania wizualne    | Playwright                                       | Gdy potrzebna jest przeglądarka; migracyjne porównania dobierane osobno               |
| Cache danych serwerowych     | TanStack Vue Query                               | Gdy potrzebne są mechanizmy cache, odświeżania i mutacji; bez dublowania ich w Pinia  |
| Ikony                        | Lucide                                           | Gdy interfejs potrzebuje biblioteki ikon; zachowaj ustalony wygląd                    |

Router, Axios, Pinia i pozostałe dodatki nie są automatyczną częścią każdej aplikacji.
Przykładowo landing page może nie potrzebować żadnego z tych trzech. Wybór Axios
nie przyjmuje automatycznie liczników call/Pinia; ich wzorzec jest osobnym wariantem.
Query można rozważyć także przy mockowanym transporcie. O wyborze decydują
potrzeby cache, odświeżania i mutacji oraz ustalenia danego projektu.

VeeValidate/Zod dobierz jako zgodny zestaw. Biblioteka ma sprawdzony wariant
VeeValidate 4 + adapter + Zod 3; nie przedstawiaj jego przypięć jako informacji
o aktualnie najnowszych wersjach. Pomocnicze paczki UI dobieraj wraz z konkretnymi
komponentami. Hosting, Cloudflare/Wrangler i dostawcę CI dobierz osobno.

## Sposób rekomendowania i przyjęcia

1. Sprawdź projekt, wymagania i istniejące narzędzia. Dla nowego Vue przygotuj
   propozycję podstawy i tylko potrzebnych dodatków z powyższych tabel.
2. Podaj uzasadnienie, wymagane pakiety/konfiguracje, przyjmowane konwencje,
   konflikty i istotne pominięcia. Po wyborze skilli domknij ich zależności
   według katalogu biblioteki. Czytaj potrzebne referencje, nie całe kompendium.
3. Dobierz zgodne wersje na podstawie środowiska i polityki instalacji odbiorcy.
   Zweryfikuj wersje Node, pnpm i paczek oraz lockfile odbiorcy. Zgody allowBuilds
   wynikają z polityki instalacji projektu.
4. Uzgodnij decyzje nieobjęte wcześniejszym upoważnieniem, zapisz przyjęty zestaw
   i odstępstwa, a potem stosuj go bez pytania o każdą regułę. Sam odczyt tej
   referencji nie upoważnia do instalowania, przepisywania konfiguracji lub publikacji.

To domyślna rekomendacja toolkitu. Gotowe konfiguracje, zakres prób i ich
ograniczenia opisują odpowiednie skille. Próby tych materiałów obejmują
wybrane elementy zestawu.
