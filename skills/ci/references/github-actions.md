# GitHub Actions — graf i artefakty

[Przykład](../assets/github-actions/README.md) zachowuje quality/build/e2e
z workflow źródłowego. Jest wariantem Vue/pnpm/Playwright/demo do dopasowania,
nie poleceniem instalacji tych narzędzi ani automatycznym workflow biblioteki.

W jednym workflow needs określa zależność jobów. quality i build są niezależne,
e2e ma needs: build i pobiera dokładnie nazwany artefakt. Przed deploy uzgodnij
bramkę obejmującą quality, build i e2e, nie samo ukończenie dowolnego joba.
Domyślne warunki powodzenia i własne if oceniaj również dla failure, skipped
oraz cancelled. Warunek pozwalający wysłać raport po błędzie nie jest bramką deploy.

Uzgodnij kontrakt artefaktu: producent, nazwa, ścieżka, commit, run ID i próba
uruchomienia, wymagane pliki oraz retencja. Sama nazwa zawierająca SHA nie wybiera
przebiegu. Nie stosuj fallbacku do ostatniego dostępnego artefaktu, gdy brakuje
żądanego. Przy matrycy rozróżniaj producentów. Nie nadpisuj raportów różnych jobów.
Przy powtórzeniach tego samego commita sprawdź też run i attempt.

Wersje akcji przypinaj i aktualizuj świadomie po kontroli zgodności runnera,
Node, wersji upload/download oraz polityk zależności. SHA z przykładu jest
snapshotem źródła, nie zapewnieniem aktualności. Nie usuwaj ostrzeżeń przez
wyciszenie zamiast rozpoznania przyczyny. Logi i raporty nie mogą ujawniać sekretów.

Przy sprawdzaniu workflow w repozytorium próbnym porównaj dwa przebiegi.
W udanym przebiegu E2E ma pobrać artefakt z joba buildu dla tego samego runu.
Po celowym błędzie testu krok raportowania ma zachować raport, job E2E ma
pozostać nieudany, a publikacja zależna od tej bramki ma być pominięta.
Sprawdź też, czy brak oczekiwanego artefaktu przerywa job, który go potrzebuje.
[Zależności jobów w GitHub Actions](https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax#jobsjob_idneeds).

Źródło: [artefakty i przekazywanie danych](https://docs.github.com/en/actions/tutorials/store-and-share-data).
