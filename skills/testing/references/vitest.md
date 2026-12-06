# Wariant Vitest

Przeczytaj [snapshot Vitest](../../../upstream/antfu/vitest/SKILL.md) dla używanego
API; sprawdź zgodność z zainstalowaną wersją. Nie kopiuj ustawień pool ani izolacji
z innego projektu. Zmiana tych ustawień wymaga oceny skutków i istniejących decyzji.

Dobieraj środowisko wg zależności: czysta logika bez DOM/sieci nie potrzebuje jsdom
ani serwera mocków; montowanie komponentu potrzebuje DOM, a HTTP przechwytywane
przez MSW również setupu transportu i resetu danych. Względne URL mogą wymagać
konkretnego origin; to potrzeba klienta, nie każdego testu HTTP.

Przy projektach Vitest sprawdź include/exclude, dziedziczenie pluginów i aliasów.
Spec wymagający sieci nie może trafić równocześnie do grupy bez jej setupu.
W Vitest 5 sprawdź przydział poleceniem
`pnpm exec vitest list --filesOnly --project=http`, podstawiając nazwę projektu
z konfiguracji. Powtórz dla pozostałych projektów i sprawdź, czy spec wymagający
mocków pojawia się tylko tam, gdzie ma odpowiedni setup. Sama lista potwierdza
przydział pliku. Działanie setupu sprawdzisz przez uruchomienie tego speca
w docelowym projekcie. [Polecenia Vitest](https://vitest.dev/guide/cli.html#vitest-list).

Przywracaj timery i mocki. Zakończenie obietnic i upływ czasu to różne rzeczy;
nie zastępuj oczekiwania na stan arbitralnym sleep. Uruchom właściwe testy oraz
kontrolę typów, jeśli zmieniają się typy lub importy.
