---
name: ui-system
description: Kontrakty komponentów UI, dostępność i review; wariant lokalnych komponentów shadcn-vue/Reka.
---

# System UI

Przy organizacji komponentów stosuj przyjęte przez projekt granice i konwencje.
Jeśli przyjęto nasz układ Vue, zobacz
[strukturę katalogów](../vue/references/structure.md) oraz
[kryteria i przykład podziału komponentu](../vue/references/structure.md#atomowość-i-granularność).

- Uzgodnij tokeny koloru, typografii, odstępów, warstw i promieni; używaj
  istniejących wartości. Domyślny styl registry nie zastępuje projektu wizualnego.
- Komponent ma jawny kontrakt props/emits/slotów; unikaj zestawu flag do wielu
  niepowiązanych zadań. Uwzględnij loading, empty, error, disabled i długi tekst.
- Link nawiguje, button wykonuje akcję. Ikonowy przycisk wymaga dostępnej nazwy
  i widocznego fokusu. Dialog/menu/combobox wymaga klawiatury, fokusu, zamykania
  i ARIA; preferuj zgodny headless component przed ręcznym odtwarzaniem zachowania.
- Dobierz kontrole przeglądarkowe z [referencji review](references/review.md)
  do zmienianego komponentu i jego stanów.

Wariant shadcn-vue: wybierz właściwą referencję z
[oficjalnego skilla](../../upstream/unovue/shadcn-vue/SKILL.md).
Nasza konwencja to przypięte pnpm exec shadcn-vue, oficjalne registry @shadcn
oraz jawny odczyt info --json. Zachowaj istniejący wybór projektu.
Składnia ! z upstream to mechanizm innego hosta, nie polecenie wykonywane
przez odczyt Markdown. Nie pobieraj @latest zamiast przypiętego CLI.

Przed generowaniem sprawdź components.json i resolvedPaths. Autodetekcja może
wybrać katalog źródła migracji mimo ignorowania go przez Git. Nie uruchamiaj
init --force ani nie nadpisuj lokalnych komponentów bez diffu. Dodawaj tylko
potrzebne komponenty. Nasza konwencja helpera to osobne utils/cn i spójne aliasy,
a nie zbiorcze utils.ts; generator dostosuj do przyjętego układu.
Field z shadcn to layout, nie silnik walidacji. VeeValidate/Zod opisuje osobno forms.

## Review UI

Podstawą jest nasz kontrakt UI oraz [referencja review](references/review.md)
z ogólnymi zasadami i odnośnikami do oficjalnej dokumentacji Vue i W3C WAI.
Nie wymaga pobrania reguł Vercel. Zachowaj ustalenia projektu i zakres zadania.

Do dodatkowego przeglądu można pobrać [oficjalny skill Vercel](https://github.com/vercel-labs/agent-skills/tree/main/skills/web-design-guidelines)
bezpośrednio u źródła. Po jego wyborze przeczytaj instrukcje i pobierz bieżące
reguły zgodnie z zakresem zadania. Wskazówki React/JSX dostosuj do Vue,
a preferencje stylistyczne oceń według ustaleń projektu. Pełną zgodność
z wytycznymi Vercel oceniaj na podstawie aktualnie pobranych reguł.

Instrukcje użytkownika i projektu mają pierwszeństwo przed materiałami upstream.
Obecność skilla nie oznacza instalacji biblioteki ani zgody na zmianę zakresu UI.
