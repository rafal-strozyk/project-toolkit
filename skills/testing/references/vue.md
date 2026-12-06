# Wariant testowania Vue

Dla konkretnego problemu wybierz referencję z
[Vue testing](../../../upstream/vuejs-ai/vue-testing-best-practices/SKILL.md).
Materiały wymagają sprawdzenia zgodności z Vue i runnerem w projekcie.

Test komponentu sprawdza propsy, renderowanie, zdarzenia i interakcje. Test Inputa
nie powinien budować fikcyjnego formularza z walidacją i submitem — te zachowania
należą do rzeczywistego formularza. Nie stubuj wszystkich dzieci automatycznie.
Rodzic renderujący router outlet sprawdza wybór widoku; filtrowanie listy testuj
u właściciela listy, nie ponownie na każdym poziomie drzewa.

Rozróżniaj nextTick (aktualizacja DOM), flushPromises (obietnice) i timery runnera.
Odmontuj wrappery i sprzątaj efekty. Każdy test store’a dostaje nową instancję
Pinia; stubuj akcje tylko wtedy, gdy nie testujesz ich implementacji.
jsdom nie potwierdza rzeczywistego layoutu, kontrastu ani pełnej dostępności.
