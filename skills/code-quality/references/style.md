# Kontrole i konwencje profilu Vue

## Reguły ESLint i Prettier

Zakres kontroli określają pliki w [profilu jakości Vue](../assets/vue-quality/README.md).

- SFC template → script → style, również w wygenerowanych komponentach UI.
- Gdy tag Vue ma kilka atrybutów, każdy zapisuj w osobnej linii. W tagu
  samozamykającym zapisanym wieloliniowo `/>` ma własną linię.
- Treść elementu Vue umieszczaj między znacznikami w osobnych liniach, także
  dla komponentów bez atrybutów. Obowiązują domyślne wyjątki ESLinta dla
  elementów liniowych i elementów takich jak `pre` i `textarea`.
- W Markdown oznacz fragment szablonu jako blok `vue` i umieść go wewnątrz
  `<template>`. Dzięki temu ESLint sprawdza atrybuty i treść jak w pliku
  `.vue`. Przykłady samego skryptu oznaczaj jako `js` lub `ts`.
- Dwa odstępy, pojedyncze cudzysłowy, bez średników, lessOpinionated.
- Nawiasy parametrów strzałkowych zawsze. Obiekty z co najmniej dwiema właściwościami
  w wielu liniach; spread jest elementem. Typy i destrukturyzacja nie mają tego progu.
- Klucze w cudzysłowach tylko gdy potrzebne, brak końcowych spacji również
  na pustych liniach i w komentarzach.
- Separator _ co trzy cyfry części całkowitej od czterech cyfr, także BigInt;
  bez grupowania ułamka i wymuszania separatorów w zapisach innych niż dziesiętne.
- Type-aware lint wykrywa no-floating-promises i no-misused-promises.
- Prettier: dwa odstępy, LF, proseWrap preserve, embeddedLanguageFormatting off.
  Nie formatuje bloków kodu Markdown innym formatterem.

## Konwencje sprawdzane w review

- `ignoreTopLevelDescribe: true` pozwala zachować wielkość liter z nazwy
  testowanego pliku. Zgodność tytułu z nazwą pliku sprawdź w review zgodnie
  z przyjętą [konwencją organizacji testów](../../testing/references/conventions.md).
- Stosuj jawne importy zgodnie z konwencją projektu. W review sprawdź, czy
  kod używa przyjętego mechanizmu importowania. Profil nie wykrywa wszystkich
  konfiguracji autoimportu.

Zakresy, wykluczenia, tsconfig i reguła polityki pnpm są jawne w plikach profilu.
Dostosowanie ścieżek nie upoważnia do osłabienia istniejącej polityki instalacji.
