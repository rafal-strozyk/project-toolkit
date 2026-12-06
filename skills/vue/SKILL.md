---
name: vue
description: Implementacja i diagnozowanie Vue 3 oraz dobór domyślnego stosu nowego projektu; konwencje do osobnego przyjęcia.
---

# Vue

Dla implementacji wybierz temat z
[Vue best practices](../../upstream/vuejs-ai/vue-best-practices/SKILL.md).
Dla objawu błędu użyj
[Vue debug guides](../../upstream/vuejs-ai/vue-debug-guides/SKILL.md).
Snapshoty są materiałem pomocniczym; sprawdź wersję i konfigurację projektu.

Właściciel stanu powinien być jawny. Dane pochodne wyrażaj przez computed,
watch wykorzystuj do efektów, nie synchronizowania dwóch kopii stanu.
Nie mutuj propsów; określ kontrakty props/emits/slotów. Wydzielaj części o osobnym
zadaniu, również bez ponownego użycia; wrapper bez odpowiedzialności nie wymaga komponentu.

Przy nowym projekcie Vue dobierz i zaproponuj
[domyślny stos projektu](references/project-defaults.md): podstawę i dodatki
uzasadnione wymaganiami. Agent wybiera materiały, nie przerzuca lektury biblioteki
na użytkownika. Zachowaj ustalenia istniejącego projektu; propozycja nie jest instalacją.

Nasze wybory Composition API/TypeScript, kolejności SFC i stylowania są opisane
w [konwencjach](references/conventions.md). Organizację katalogów i publiczne
indeksy opisuje [struktura](references/structure.md). Stosuj te referencje po
przyjęciu ich przez projekt, bez narzucania Pinia, Tailwinda ani shadcn.

Przy migracji istniejącego UI dobierz osobno skill migration i zaproponuj metodę
porównania adekwatną do zadania. Domyślny stos Vue nie ustanawia A/B ani tolerancji
różnic; istniejące kryteria odbioru pozostają w mocy.

Testy komponentów dobieraj do istniejącego runnera. Sprawdź zachowanie i typy,
a layout w przeglądarce; samo jsdom nie potwierdza renderowania. Współdzielony
stan i logikę wydzielaj do rozwiązań już wybranych przez projekt.

## Pierwszeństwo ustaleń

Instrukcje użytkownika, ustalenia i rzeczywista konfiguracja projektu mają
pierwszeństwo przed przykładami upstream. Przyjęte konwencje biblioteki stosuj
wyłącznie w wybranym zakresie. Konflikt nazwij i rozwiąż w kontekście zadania;
nie zmieniaj projektu ani importowanych materiałów tylko dla zgodności ze snapshotem.
