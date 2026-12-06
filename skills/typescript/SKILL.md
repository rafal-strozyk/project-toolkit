---
name: typescript
description: Modelowanie typów TypeScript, tryb strict, zawężanie i granice danych runtime.
---

# TypeScript

Wspólne dla JS i TS zasady opisują [konwencja utility](../code-quality/SKILL.md#pliki-utility-js-i-ts)
i [walidacja danych na granicy API](../api-contracts/SKILL.md#walidacja-na-granicy-api).
Alias `@` opisuje [domyślny profil Vue](../vue/references/project-defaults.md).

Przy doborze wspólnych stałych zobacz [wariant constants](../code-quality/references/constants.md),
w tym wpływ zamrażania na typy literalne i `DeepReadonly<T>`.

- W nowych projektach TypeScript domyślnie ustaw `strict: true`. W istniejących
  projektach zachowaj przyjęte reguły `tsconfig.json`. Nie wyciszaj błędu typów
  przez osłabienie konfiguracji całego projektu.
- Nie omijaj sprawdzania typów przez `let value!: Type`, `value!`, rzutowania
  ani dyrektywy wyciszające błędy, gdy można poprawnie zamodelować i zawęzić typ.
  Preferuj pewną inicjalizację lub jawny typ z `undefined` i sprawdzenie przed
  użyciem. Zasada dotyczy również testów; asercja nie jest walidacją runtime.
- Niesprawdzone dane z JSON, URL i storage traktuj jako `unknown` do czasu
  zawężenia lub walidacji. Generyk Axios i asercja `as SomeType` wpływają
  na typ widziany przez kompilator. Faktyczną wartość sprawdza walidator.
- Preferuj `unknown` i zawężanie nad `any`. Dyskryminowane unie stosuj tam, gdzie
  stany mają różne kontrakty; unikaj modeli dopuszczających sprzeczne kombinacje.
- Zachowuj `import type` przy `verbatimModuleSyntax`. Nie twórz deklaracji modułu
  tylko po to, aby ukryć błędny import albo brak paczki.
- Typy props/emits i publicznych composables powinny jasno określać wartości
  opcjonalne, `null`, mutowalność i wynik asynchroniczny.
- Rozbudowane typy uzasadniaj wygodą użycia i wykrywaniem błędów. Nie przenoś
  prostych reguł biznesowych do skomplikowanej metaprogramistyki typów.

## Zakres kontroli typów

Zacznij od komendy `typecheck` projektu. Gdy układasz ją dla pojedynczej
konfiguracji, użyj `tsc --noEmit` dla plików TypeScript lub
`vue-tsc --noEmit`, gdy projekt zawiera komponenty `.vue`. Vue SFC wymagają
obsługi skryptu i szablonu przez `vue-tsc`. Przy kilku konfiguracjach sprawdź
każdą konfigurację aplikacji, testów i narzędzi, którą obejmuje komenda CI.

Podaj `--project` z właściwym `tsconfig` i użyj `--showConfig`, by sprawdzić
końcowe opcje po `extends`. `--listFilesOnly` pokazuje faktyczny zestaw plików,
a `--explainFiles` wyjaśnia, dlaczego plik w nim jest. Sprawdź reprezentatywny
plik kodu, test i komponent. Na przykład w projekcie Vue komenda
`pnpm exec vue-tsc --project tsconfig.json --listFilesOnly` powinna wypisać
`src/main.ts`, `tests/App.spec.ts` i `src/App.vue`, jeśli to pliki projektu.
Następnie uruchom właściwą kontrolę z `--noEmit`.

[Opcje CLI TypeScript](https://www.typescriptlang.org/docs/handbook/compiler-options.html),
[sprawdzanie typów SFC Vue](https://vuejs.org/guide/typescript/overview.html).

Źródło do sprawdzania zachowania TypeScript: https://www.typescriptlang.org/docs/.

Instrukcje użytkownika i projektu mają pierwszeństwo. Nie zmieniaj znaczenia
uzgodnionych wzorców podczas ich przenoszenia; alternatywy przedstaw przed zmianą.
