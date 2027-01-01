# Rozwój project-toolkit

Ten przewodnik opisuje pracę nad samą biblioteką. Jeśli dobierasz materiały
do innego projektu, skorzystaj z [przewodnika adopcji](ADOPTION-GUIDE.md).

## 1. Dobierz proces do zmiany

Prowadź jeden temat naraz. Dobierz zakres pracy tak, aby w pull requeście
(PR) dało się ocenić jeden rezultat. Poniższe zasady dotyczą utrzymania
toolkitu. Projekty korzystające z biblioteki mają własne konwencje.

| Zmiana                                                       | Zalecany przebieg                                                                                                                       |
| ------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------- |
| Literówka, link lub drobne doprecyzowanie bez zmiany zaleceń | Opisz cel i weryfikację w PR. Pomiń issue i osobny plan.                                                                                |
| Błąd                                                         | W issue zapisz sposób odtworzenia oraz wynik oczekiwany i faktyczny. W PR pokaż próbę przed poprawką i po niej.                         |
| Nowa referencja, skill lub zmiana zaleceń                    | Uzgodnij zakres, zapisz plan w issue i sprawdź materiał w scenariuszu odbiorcy.                                                         |
| Aktualizacja upstream                                        | W issue wskaż rewizje i zakres importu. W PR przedstaw wynik [przeglądu upstream](skills/knowledge-maintenance/references/upstream.md). |
| Migracja o nieznanej zgodności                               | Najpierw wykonaj ograniczoną próbę. O dalszej pracy zdecyduj na podstawie wyniku.                                                       |
| Duża zmiana                                                  | Zapisz wspólny cel w jednym issue. Wydziel zależne zadania, gdy mają osobne kryteria odbioru.                                           |

Każda ścieżka obejmuje sprawdzenie wyniku, review i scalenie. Dla błędu
lub drobnej poprawki możesz od razu skorzystać z odpowiedniego wiersza.

## 2. Oceń propozycję i uzgodnij zakres

Zacznij od [propozycji rozwoju](DEVELOPMENT-PROPOSALS.md) i sprawdź, czy
istnieje już issue lub PR dotyczący tego problemu. Priorytet
w dokumencie jest orientacyjny. Sam wpis nie oznacza zgody na realizację.

Sprawdź, co biblioteka już oferuje, komu czego brakuje i jak można wykazać
poprawę. Uzgodnij z opiekunem projektu oczekiwany wynik i granice zmiany.
Jeśli wynik zależy od nieznanej zgodności wersji, zacznij od osobnej próby.
Jej wynikiem może być uzasadniona decyzja o odłożeniu migracji.

### Co zrobić z propozycją po ocenie

- **Przyjęta.** Zachowaj wpis do zakończenia prac. W issue odwołaj się
  do propozycji i tam prowadź dalsze ustalenia.
- **Wymaga próby.** Zapisz w issue pytanie, zakres próby i warunek powodzenia.
  Dodaj wynik, wersje, ograniczenia i rekomendację. Zamknij zadanie badawcze
  po odpowiedzi na pytanie. Wdrożenie wymaga uzgodnienia zakresu.
- **Odłożona.** Dopisz do propozycji konkretny warunek powrotu, np. wydanie
  stabilnej wersji zależności. Jeśli prace wstrzymano, zapisz w issue stan
  prób i sposób wznowienia.
- **Odrzucona lub zastąpiona.** Po uzgodnieniu z opiekunem usuń nieaktualny
  wpis. Powód i ewentualny odnośnik do następcy zapisz w issue lub PR
  porządkującym listę. Zamknij zbędne zgłoszenie z wyjaśnieniem.

## 3. Zapisz ustalenia w issue

Dla wybranej propozycji uzupełnij istniejące issue lub otwórz nowe.
Wybierz formularz według oczekiwanego wyniku.

- [Rozwój biblioteki](.github/ISSUE_TEMPLATE/enhancement.yml) prowadzi od problemu do planu weryfikacji.
- [Zgłoszenie błędu](.github/ISSUE_TEMPLATE/bug.yml) zbiera kroki odtworzenia i oba wyniki.
- [Analiza techniczna](.github/ISSUE_TEMPLATE/investigation.yml) pomaga ustalić, jaka próba pozwoli podjąć decyzję.

W nietypowym przypadku możesz otworzyć puste issue. Gdy zgłoszenie
już istnieje, uzupełnij w nim brakujące informacje przed rozpoczęciem prac.

W tytule nazwij oczekiwany efekt. W opisie podaj problem i odbiorcę, cel,
zakres, wyłączenia oraz obserwowalne kryteria akceptacji. Przy każdym
kryterium wskaż sposób sprawdzenia. Dodaj istotne ryzyka, zależności
i odnośniki do wcześniejszych ustaleń. Pomiń sekcje bez treści.

### Przykład issue — ręczna adopcja offline

- **Problem.** Odbiorca bez sieci nie może w trakcie importu pobrać
  zaufanych sum z oficjalnego wydania.
- **Cel.** Odbiorca może wybrać, skopiować i sprawdzić materiały bez sieci.
- **Zakres.** Opisać przygotowanie zaufanych sum przed odłączeniem sieci,
  weryfikację wydania, wybór zależności, kopiowanie i zapis pochodzenia.
- **Poza zakresem.** Zmiana formatu wydania i automatyzacja importu.
- **Kryteria akceptacji.** W projekcie tymczasowym można bez sieci sprawdzić
  manifest przed odczytem, ZIP przed rozpakowaniem i pliki po imporcie.
  Niezgodna suma zatrzymuje użycie wydania. Zmiana skopiowanego pliku
  powoduje błąd weryfikacji importu.

- **Ryzyko.** Suma dostarczona razem z plikiem przez niezaufane źródło
  nie potwierdza pochodzenia. Użyj sum zapisanych z oficjalnego wydania.
- **Plan próby.** Uzupełnij `ADOPTION-GUIDE.md`. Przejdź instrukcję bez sieci
  na poprawnym wydaniu, potem osobno z błędną sumą ZIP-a, błędną sumą
  manifestu i zmienionym plikiem po imporcie. Zapisz etap wykrycia każdej różnicy.

## 4. Zaplanuj pracę

W issue zapisz krótki plan obejmujący pliki, kolejność prac i sposób
sprawdzenia kryteriów. Jeśli części można niezależnie ocenić i scalić,
rozważ osobne PR-y. Wskaż ich kolejność i zależności.

### Gotowość do rozpoczęcia (Definition of Ready)

Przed implementacją sprawdź, czy możesz odpowiedzieć na trzy pytania.
Wystarczą ustalenia w issue lub, dla drobnej poprawki, opis zmiany.

- [ ] Czy problem nadal występuje i wiadomo, kto skorzysta na zmianie?
- [ ] Czy zakres, wyłączenia i sposób sprawdzenia efektu są jasne?
- [ ] Czy rozpoznano ryzyka i zależności oraz rozstrzygnięto decyzje
      blokujące bieżący etap?

## 5. Przygotuj gałąź i wykonaj zmianę

Sprawdź stan katalogu roboczego, bieżącą gałąź i upstream. W ramach
uprawnień odśwież referencje zdalne i porównaj historię gałęzi bazowej
z upstreamem. Gdy nie możesz potwierdzić aktualności, zgłoś ograniczenie.
Przy rozbieżności uzgodnij synchronizację i zachowaj lokalne zmiany.

Zwykle utwórz gałąź tematyczną od aktualnego `main`. Zalecany wzór to
`typ/numer-krótki-opis`, np. `docs/12-offline-adoption` lub
`fix/18-import-validation`. Bez issue pomiń numer, np. `docs/repair-links`.

Grupuj commity według celu. W wiadomościach i tytułach PR stosuj krótki
angielski opis w stylu Conventional Commits, np. `docs(adoption): explain offline import`
lub `fix: detect missing import files`. Zakres w nawiasach jest opcjonalny.
Przed commitem przejrzyj zmiany w indeksie. Po działaniu hooków sprawdź,
czy automatyczne poprawki zachowały zamierzony zakres.

Nowe pomysły wykraczające poza cel odłóż do osobnego rozpatrzenia.
Jeśli musisz zmienić uzgodniony zakres, omów to z opiekunem i uaktualnij issue.

Przy pracy z agentem obowiązują [instrukcje dla agentów](AGENTS.md),
w tym osobne zgody na commit i push po przedstawieniu konkretnego planu.

## 6. Sprawdź wynik

Przejdź kryteria akceptacji i zapisz wyniki prób, także dla scenariuszy
błędów. Przy nowym skillu uzupełnij [indeks](README.md#katalog-materiałów)
i [katalog](catalog.json). Do nowej referencji dodaj odnośnik z wejścia skilla.

| Zakres zmian          | Wymagane kontrole                         |
| --------------------- | ----------------------------------------- |
| Każda zmiana          | `pnpm validate:skills`                    |
| Dodatkowo Markdown    | `pnpm format:check`, `pnpm lint:markdown` |
| Dodatkowo JS, TS, Vue | `pnpm lint:code`                          |

Dobierz też [kontrole biblioteki](README.md#sprawdzenie) do zmienionych
skryptów i przykładów. Przejrzyj diff pod kątem zmian poza zakresem,
danych wrażliwych i rzeczywistych ścieżek lokalnych.

Przy zmianach walidatora uruchom `pnpm test:validator`, przy zmianach typów
lub objętych kontrolą przykładów `pnpm check:types`, a przy zmianie zależności
`pnpm check:versions`. Snapshotów upstream nie formatuj ani nie poprawiaj ręcznie.

## 7. Przygotuj PR i przeprowadź review

Wypełnij [szablon PR](.github/pull_request_template.md) i usuń zbędne sekcje.
Przy drobnej poprawce wystarczą cel i weryfikacja. Przy szerszej zmianie
odpowiedz krótko na poniższe pytania.

- **Cel.** Co zmienia się dla odbiorcy? Jeśli PR kończy całe issue, użyj
  np. `Closes #12`. Przy częściowej realizacji użyj `Refs #12` i wskaż pozostały zakres.
- **Decyzje.** Które rozwiązanie wybrano i dlaczego? Czy zmienia zgodność,
  wymaga migracji lub wpływa na dotychczasowe kopie materiałów?
- **Weryfikacja.** Jak odtworzyć próbę? Podaj wynik dla każdego kryterium,
  istotne wersje i ograniczenia. Wskaż pominięte kontrole i przyczynę.

Autor przegląda cały diff przed zgłoszeniem PR. Recenzent sprawdza
kryteria akceptacji i obszary ryzyka. Przy samodzielnej pracy wykonaj
ten sam przegląd i zaznacz w PR, że był to przegląd własny.

### Przegląd materiałów biblioteki

- Czy odbiorca lub agent może znaleźć instrukcję i wykonać ją z materiałami
  toolkitu oraz konfiguracją własnego projektu, bez repozytorium źródłowego?
- Czy materiał uzupełnia istniejącą wiedzę bez powielania instrukcji?
  Czy rozdziela wymogi technologii, konwencje i rekomendacje?
- Czy sprawdzono wersje API, przykłady i zachowanie w razie błędu?
  Czy instrukcja wskazuje, kiedy przerwać pracę lub poprosić o decyzję?
- Czy katalog, zależności, linki, metadane pochodzenia i licencje są spójne?
  Czy przy imporcie sprawdzono różnice, rewizje i integralność?

Odróżniaj uwagi blokujące od sugestii. Po poprawkach ponów odpowiednie
próby i sprawdź zmieniony diff. Trwałe zalecenia dla odbiorców zapisz
w materiałach biblioteki, aby ich stosowanie nie wymagało lektury PR.

## 8. Scal zmianę i zamknij temat

W PR kończącym temat usuń z listy propozycji zrealizowany wpis.
Przy częściowej realizacji pozostaw opis tego, co nadal wymaga pracy.
Historię decyzji zachowaj w issue i PR.

### Warunki zakończenia (Definition of Done)

Przed scaleniem sprawdź bieżącą wersję PR.

- [ ] Spełniono kryteria dla zakresu PR i udokumentowano wyniki prób.
- [ ] Dokumentacja, indeksy i lista propozycji odpowiadają zakresowi zmiany.
- [ ] Oceniono zgodność, zakończono review i rozwiązano uwagi blokujące.
- [ ] Wymagane kontrole lokalne i [CI](.github/workflows/ci.yml) przeszły
      dla aktualnych zmian. Wyjaśniono każdy pominięty lub przerwany job.

Osoba scalająca sprawdza gałąź docelową i spełnienie reguł repozytorium.
Dla jednego spójnego celu preferuj **Squash and merge**, jeśli jest dostępny.
Sprawdź tytuł i treść wynikowego commita. Gdy osobne commity mają wartość
dla późniejszego przeglądu lub wycofania zmian, uzgodnij z opiekunem
dostępną metodę zachowującą podział.

Po scaleniu domknij temat.

- [ ] Sprawdź wynik CI na `main`. W razie regresji ustal z opiekunem,
      czy przygotować poprawkę, czy wycofać zmianę.
- [ ] Zamknij powiązane issue po realizacji całego zakresu. Przy kilku PR-ach
      odnotuj postęp i pozostaw issue otwarte do ostatniego z nich.
- [ ] Jeśli gałąź tematyczna nie jest już używana, jej właściciel może ją usunąć.

Scalenie kończy pracę nad zmianą. Publikację prowadź osobno według
[przewodnika wydania](RELEASE-GUIDE.md).
