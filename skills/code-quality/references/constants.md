# Stałe i słowniki JS/TS — nasza konwencja

Agent proponuje tę konwencję, gdy projekt potrzebuje współdzielonych wartości
protokołu, reguł domenowych lub konfiguracji. Obowiązuje po przyjęciu przez projekt,
nie wynika z wymogów JavaScript ani TypeScript i nie wymaga Vue.

## Organizacja i nazwy

- Współdzielone stałe i słowniki umieszczaj w src/constants/. Nazwa pliku opisuje
  zawartość, np. httpStatus.js/.ts lub bookingStatus.js/.ts. Importuj konkretny plik,
  bez zbiorczego constants/index i bez ogólnego constants.js/.ts.
- Eksportowany słownik i jego klucze zapisuj w UPPER_SNAKE_CASE, np.
  HTTP_STATUS.BAD_REQUEST. Wspólna semantyka jest podstawą wydzielenia:
  zastąp status HTTP nazwą znaczenia, zamiast powtarzać nieopisane liczby.
- Wydzielaj wartości mające znaczenie i odpowiedzialność. Nie zamieniaj mechanicznie
  każdego 0/1, lokalnego indeksu lub prostego działania arytmetycznego na stałą.
  Mała stała używana tylko wewnątrz jednej funkcji może zostać lokalnie.
- Użyj istniejącego słownika lub odpowiedniej stałej biblioteki, jeśli projekt już
  je ma. Nie twórz konkurencyjnych katalogów ani nie instaluj paczki dla kilku liczb.

## Płaski słownik: Object.freeze

```js
export const HTTP_STATUS = Object.freeze({
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
})
```

To wspólny wzorzec JS/TS. Object.freeze blokuje zmianę własnych właściwości
w runtime. Dla takiego bezpośredniego płaskiego literału TypeScript zachowuje
readonly oraz literalne 400/401/403 bez dodatkowego as const. Wcześniej poszerzonego
number nie zawęzi jednak ponownie do konkretnej liczby. Samo as const jest
operacją typowania: nie zamraża obiektu w runtime.

Wspólne przykłady do adaptacji:
[JavaScript](../assets/constants/javascript/httpStatus.js) i
[TypeScript](../assets/constants/typescript/httpStatus.ts). Zawierają statusy
potrzebne w przykładzie, nie pełny rejestr HTTP. Komunikaty i kody błędów domeny
mają osobną semantykę niż status HTTP; nie łącz ich w jeden słownik.
Test kontraktu HTTP powinien nadal sprawdzać oczekiwane liczby protokołu, a nie
wyliczać oczekiwanej wartości z tego samego słownika co badany kod.

## Zagnieżdżone dane: opcjonalny deepFreeze

Object.freeze jest płytkie. Dla rzeczywiście zagnieżdżonego słownika lub konfiguracji
agent dobiera helper: [JavaScript](../assets/constants/javascript/deepFreeze.js)
albo [TypeScript](../assets/constants/typescript/deepFreeze.ts). Kopiuje tylko
wariant pasujący do projektu do utils/deepFreeze.js/.ts; nie tworzy nieużywanego
helpera aplikacji wyłącznie dlatego, że znajduje się w bibliotece.

```js
import { deepFreeze } from '../utils/deepFreeze.js'

export const BOOKING_RULES = deepFreeze({
  AGE: {
    MIN: 3,
    MAX: 18,
  },
  ALLOWED_DAYS: ['MONDAY', 'WEDNESDAY'],
})
```

Kontrakt helpera:

- Zamraża przekazane dane w miejscu i zwraca tę samą referencję. Nie klonuje ich;
  inne aliasy tych obiektów także zobaczą zamrożenie. Wywołuj raz przy definicji
  stałej, nie podczas każdego renderowania lub requestu.
- Obsługuje zwykłe obiekty (również z prototypem null) i standardowe tablice
  z tego samego realm. Prymitywy pozostawia bez zmian. Przechodzi także po
  kluczach symbolicznych i nieenumerowalnych własnych właściwościach danych.
- WeakSet chroni przed ponownym przejściem po cyklach i współdzielonych referencjach.
  Iteracyjne przejście nie zależy od głębokości stosu rekurencji.
- Najpierw sprawdza cały graf, a dopiero potem zamraża węzły. Nieobsługiwany węzeł
  lub accessor powoduje TypeError przed zamrożeniem danych przez helper.
- Odrzuca Map, Set, Date, RegExp, TypedArray, funkcje i instancje klas, także
  podklasy tablic. Nie obiecuje niemutowalności ich wewnętrznego stanu.
  Nie wykonuje getterów ani setterów — takie właściwości odrzuca.
- Wejściem mają być zaufane zwykłe dane, nie Proxy, DOM, obiekty hosta ani obiekty
  z innych realm. Proxy nie da się tutaj wiarygodnie wykryć; pułapki mogą wykonać
  kod podczas inspekcji. Nie jest to mechanizm zabezpieczania niezaufanego kodu.
- Wariant TS zwraca DeepReadonly<T>; const type parameter zachowuje zagnieżdżone
  literały i readonly tuple przy bezpośrednim przekazaniu literału (TS 5+).
  Readonly dotyczy typu wyniku, nie zmienia deklarowanych typów wcześniejszych aliasów.
  Typ nie zastępuje kontroli obsługiwanego grafu w runtime. Wariant JS działa
  bez kompilacji TS; jego JSDoc zachowuje typ wejścia, ale nie deklaruje głębokiego
  readonly w edytorze. Do statycznej ochrony TS dobierz wariant .ts.

Dla płaskiego HTTP_STATUS helper nie jest potrzebny. Nie wprowadzaj automatycznie
rekurencyjnego zamrażania store'ów, reaktywnego stanu, danych użytkownika czy DTO.
Nie jest to wymóg deep-freeze każdego obiektu aplikacji.

## Pochodzenie i sprawdzenie

To konwencja i opcjonalne helpery toolkitu. Wyniki sprawdzenia obu
implementacji i typowania dokumentuje [próba](../../../evaluations/constants/README.md)
w pełnym repozytorium toolkitu.
Aktualny zestaw obejmuje 44 testy wykonania dla obu implementacji. Kompilator
sprawdza osobno kontrakty typów `deepFreeze` i `HTTP_STATUS`. Niezależna próba
objęła 57 przypadków. Dokładny zakres i ograniczenia opisuje próba.

Źródła mechanizmów:

- [Object.freeze i deep freezing](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/freeze)
- [TypeScript — const assertions](https://www.typescriptlang.org/docs/handbook/release-notes/typescript-3-4.html#const-assertions)
- [TypeScript — const type parameters](https://www.typescriptlang.org/docs/handbook/release-notes/typescript-5-0.html#const-type-parameters)
