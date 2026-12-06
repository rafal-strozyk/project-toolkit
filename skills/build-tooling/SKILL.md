---
name: build-tooling
description: Konfiguracja Vite, aliasów, środowisk, pluginów i weryfikacja buildu.
---

# Vite i środowiska

Referencje: [Vite upstream](../../upstream/antfu/vite/SKILL.md).
Przed zmianą odczytaj konfigurację Vite, TypeScript i skrypty package.json.
Zachowaj zgodność aliasów, zakresu typecheck i ustawień runnera testów.

- VITE_ to publiczna konfiguracja klienta, nie sekret. Ustal wymagane klucze,
  typy i walidację oraz przykłady bez sekretów w .env.example.
- Odróżniaj konfigurację podczas buildu od runtime. Tryby, adresy API i użycie
  mocków są decyzjami projektu, nie wartościami kopiowanymi z prototypu.
- Pluginy i integracje frameworka dobieraj do roli. Nie przenoś konfiguracji
  innej aplikacji w ciemno ani nie dodawaj niezamówionych autoimportów.
- Kompilator styli musi pasować do przyjętego SCSS i polityki zależności.
  Nie zatwierdzaj skryptu zależności jedynie dla obejścia blokady instalacji.
- Sprawdź typy, właściwe testy i build dla zmienionych trybów. Preview służy
  lokalnemu oglądaniu buildu. Zielony test DOM nie potwierdza wyglądu w przeglądarce.
- Optymalizację bundla poprzedź pomiarem; cache hostingu nie jest cache bundlera.

Jeśli projekt przyjął [domyślną podstawę Vue](../vue/references/project-defaults.md),
sprawdź alias między Vite a TypeScript. Gdy import działa w aplikacji, lecz
test zgłasza brak modułu, sprawdź, czy Vitest wczytuje tę samą konfigurację
Vite lub przejmuje jej aliasy. Za zakres typowania odpowiada
[konfiguracja TypeScript](../typescript/SKILL.md#zakres-kontroli-typów).

Instrukcje użytkownika i projektu mają pierwszeństwo. Nie zmieniaj znaczenia
uzgodnionych wzorców podczas ich przenoszenia; alternatywy przedstaw przed zmianą.
