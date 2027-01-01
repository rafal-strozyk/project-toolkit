# Raportowanie testów w CI

Zacznij od komendy testów, wersji z lockfile’a i konfiguracji reporterów.
Obejrzyj wynik udanego przebiegu i celowej porażki. Ustal, kto czyta raport,
co blokuje publikację i czy projekt wymaga dostarczenia raportu nawet po sukcesie.
Wykorzystaj istniejący format. Do samego pokazania statusu wystarczy wynik kroku CI.

## Konwencja toolkitu

Pokaż najpierw wynik i etap wymagający uwagi. W krótkim podsumowaniu (summary)
umieść liczniki, kilka najważniejszych błędów i wskazówkę, gdzie szukać reszty.
Log kroku służy do odtworzenia przebiegu, JSON lub JUnit XML do automatycznej
analizy, a artefakt HTML do przeglądania przypadków. Trace pomaga odtworzyć
sekwencję działań, zrzut ekranu pokazuje stan interfejsu w konkretnej chwili.

### Przykład zakończonego joba

**Testy aplikacji — failed**

| Etap          | Co sprawdza                    | Status  |
| ------------- | ------------------------------ | ------- |
| Przygotowanie | Instalacja z lockfile’a        | passed  |
| Testy         | Zachowanie koszyka             | failed  |
| Build         | Budowanie aplikacji po testach | skipped |

Wynik końcowy pobierz z CI po zakończeniu joba. W trakcie pracy oznacz stan jako
bieżący. Rozróżnij wykonanie poprawne (`passed`), błąd (`failed`), pominięcie
(`skipped`) i anulowanie (`cancelled`). Przy braku informacji wpisz „brak danych”.
Po przerwaniu oznacz zakres częściowy. Nie przypisuj wszystkim testom statusu joba.

### Przykład wyników testów

| Total | Passed | Failed | Skipped | Todo | Flaky | Błędy uruchomienia | Czas przebiegu |
| ----- | ------ | ------ | ------- | ---- | ----- | ------------------ | -------------- |
| 5     | 2      | 1      | 1       | 1    | —     | —                  | 3,2 s          |

<details>
<summary>1 nieudany przypadek w 1 pliku</summary>

- `tests/cart.test.js`
  - ❌ Koszyk uwzględnia rabat

</details>

Kreska oznacza brak danych. Zero wpisuj tylko dla potwierdzonego zera.
W tym przykładzie dwa zaliczone przypadki obejmują ewentualne sukcesy po retry.
Gdy znasz ich liczbę, podpisz kolumnę „w tym flaky”. Gdy reporter wydziela
`flaky` jako rozłączną kategorię, dodaj ją do sumy dokładnie raz.
Licz przypadki w ramach wariantu, bez mnożenia przez liczbę prób.
Oddziel błędy startu, konfiguracji i zbierania testów od porażek asercji.
Podaj jednostkę i źródło czasu. Przy równoległości suma czasów przypadków
może przekroczyć czas całego przebiegu.

### Krótkie warianty podsumowania

Po pełnym sukcesie wystarczy jedna linia, np. **Testy jednostkowe — passed ·
24 z 24 zaliczone · 4,1 s według zegara CI**.

Gdy proces zakończył się błędem przed utworzeniem pliku, pokaż znany wynik
i wskaż, gdzie szukać przyczyny.

> **Testy jednostkowe — failed**
>
> Proces zwrócił kod 1. Brakuje pliku raportu, więc statystyki są niedostępne.
> Sprawdź log kroku „Testy”.

Przykład z ponowieniem pokazuje te same pięć przypadków na dwa sposoby.
Jeden z czterech zaliczonych testów przeszedł dopiero przy drugiej próbie.

| Sposób liczenia         | Total | Passed | Failed | Flaky |
| ----------------------- | ----- | ------ | ------ | ----- |
| Flaky wśród zaliczonych | 5     | 4      | 1      | 1     |
| Flaky osobno            | 5     | 3      | 1      | 1     |

## Dane zależne od reportera

Weryfikuj znaczenie pól na próbce z wersji projektu. Poniższe wyniki pochodzą
z lokalnych prób pięciu przypadków w każdym runnerze.

| Źródło             | Pominięcia i todo             | Sukces po retry                 | Skąd wziąć szczegóły        |
| ------------------ | ----------------------------- | ------------------------------- | --------------------------- |
| Vitest JSON        | Osobne liczniki               | Wśród zaliczonych               | `assertionResults`          |
| JUnit XML z Vitest | Łącznie jako pominięte        | Brak osobnego licznika w próbce | `testcase`                  |
| Playwright JSON    | `skipped`, brak licznika todo | Osobne `flaky`                  | Wyniki prób w HTML lub JSON |

- [Vitest JSON](https://vitest.dev/guide/reporters) 5.1.0 zwrócił
  `numTotalTests` 5, `numPassedTests` 2, `numFailedTests` 1,
  `numPendingTests` 1 i `numTodoTests` 1. Szczegóły pobierz z
  `testResults[].assertionResults[]`. Sukces po ponowieniu miał status
  `passed`. Bez potwierdzenia historii prób pozostaw flaky nieznane.
  Czas całej komendy można zmierzyć osobno w CI.
- JUnit XML z tej samej próby zapisał zarówno pominięcie, jak i todo jako
  `<skipped/>`. Pokaż dwa pominięcia i nieznane todo. Sprawdź dialekt producenta,
  jednostkę `time`, znaczenie `failure` i `error` oraz rozszerzenia retry.
  Wybierz jeden poziom agregacji, np. przypadki `testcase` lub kompletne
  liczniki zestawu. Dodanie liczników rodzica i dzieci zawyży wynik.
- [Playwright JSON](https://playwright.dev/docs/test-reporters) 1.65.0
  zwrócił w `stats` dwie pozycje `expected` (w tym oczekiwaną porażkę),
  jedną `unexpected`, jedną `flaky` i jedną `skipped`. Suma wynosi pięć.
  Zachowaj nazwy „zgodne z oczekiwaniem” i „niezgodne z oczekiwaniem”,
  gdy projekt używa oczekiwanych porażek. Sprawdź również `errors` poza
  przypadkami i przelicz `stats.duration` z ms na sekundy. Szczegóły
  [ponowień](https://playwright.dev/docs/test-retries) udostępnij w HTML.

## Rekomendacje na wypadek awarii

Dla każdej próby użyj świeżej ścieżki, np. `reports/unit/results.json`
w izolowanym katalogu joba. Po zakończeniu procesu sprawdź kolejno:

1. Brak pliku — sprawdź, czy testy wystartowały i gdzie reporter zapisuje dane.
2. Pusty plik — zgłoś brak treści, możliwe przerwanie zapisu.
3. Błędna składnia lub niezgodna struktura — zgłoś błąd odczytu lub formatu.
4. Poprawny raport z `total = 0` — pokaż zero i sprawdź filtry oraz politykę
   projektu dla braku testów. Sam raport nie przesądza o sukcesie.

Jeśli raportowanie działa w tym samym procesie sterującym, przechwyć również
niezerowy kod testów. Pseudokod zakłada opcjonalne podsumowanie.

```text
wynik = uruchom_i_zachowaj_status(testy)
spróbuj:
    raport = odczytaj_i_sprawdź_dane_bieżącej_próby()
    zapisz_bezpieczne_podsumowanie(wynik, raport)
w razie błędu raportowania:
    ostrzeż_bez_przerywania("Raport niedostępny, sprawdź log kroku")
zakończ_z_pierwotnym_statusem(wynik)
```

Zachowaj także informację o sygnale lub błędzie startu bez kodu wyjścia.
Jeśli raport jest obowiązkowy, sprawdź jego dostarczenie osobną bramką.
Nie pozwól, by wyjątek parsera lub zapisu przesłonił błąd testów.

## Wariant technologiczny — GitHub Actions

Po instalacji zależności w jobie z Bash i projektowym skryptem `test`
możesz zapisać sam status nawet bez parsera. Zachowaj zwykłe zakończenie
kroku testów. Poniższy krok raportujący działa również po porażce.

```yaml
- name: Testy
  id: tests
  run: pnpm run test

- name: Podsumowanie testów
  if: ${{ !cancelled() }}
  shell: bash
  env:
    RESULT: ${{ steps.tests.outcome }}
  run: |
    case "$RESULT" in
      success) status=passed ;;
      failure) status=failed ;;
      skipped|cancelled) status="$RESULT" ;;
      *) status=unknown ;;
    esac
    if ! printf '### Testy — %s\n' "$status" >> "$GITHUB_STEP_SUMMARY"; then
      echo '::warning::Nie udało się zapisać podsumowania testów.'
    fi
```

[Kontekst kroku](https://docs.github.com/en/actions/reference/workflows-and-actions/contexts#steps-context)
udostępnia `outcome` przed zastosowaniem `continue-on-error` i `conclusion`
po nim. Nie włączaj tolerowania błędu testów dla samego raportowania.
W zależnym jobie wynik ukończonego producenta odczytasz z `needs.<job_id>.result`.
Ustaw [warunek wykonania](https://docs.github.com/en/actions/reference/workflows-and-actions/expressions#status-check-functions)
także dla wysyłania diagnostyki. `!cancelled()` pomija anulowanie.
`always()` pozwala spróbować krótkiego zapisu także po anulowaniu, o ile
runner nadal działa. Utrata runnera może uniemożliwić publikację.

### Podsumowanie po zakończeniu producentów

Domyślnie [zależny job](https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax#jobsjob_idneeds)
zostanie pominięty po błędzie lub pominięciu poprzednika. Wstaw poniższy
fragment pod `jobs` obok istniejących jobów `unit` i `e2e`. Warunek na poziomie
joba pozwala odczytać oba wyniki także po porażce. Przykład pomija anulowany
przebieg i zachowuje oryginalne nazwy statusów GitHub Actions.

```yaml
report:
  needs: [unit, e2e]
  if: ${{ !cancelled() }}
  runs-on: ubuntu-latest
  permissions: {}
  steps:
    - name: Wyniki jobów
      shell: bash
      env:
        UNIT: ${{ needs.unit.result }}
        E2E: ${{ needs.e2e.result }}
      run: |
        if ! printf '### Wyniki jobów\n\n- Unit — %s\n- E2E — %s\n' "$UNIT" "$E2E" >> "$GITHUB_STEP_SUMMARY"; then
          echo '::warning::Nie udało się zapisać wyników jobów.'
        fi
```

W obu przykładach zapis jest opcjonalny. Ostrzeżenie dotyczy lokalnego zapisu
do pliku. Zakończenie joba `report` sukcesem nie potwierdza sukcesu producentów.
Publikację uzależnij bezpośrednio od wszystkich wymaganych bramek.

### Rozmiar podsumowania

[GitHub podsumowuje kroki](https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-commands#adding-a-job-summary)
z osobnych plików. Limit wynosi **1 MiB na krok**. Przekroczenie limitu
powoduje błąd wysyłania podsumowania bez zmiany statusu joba.
Zmierz rozmiar gotowego Markdowna w bajtach UTF-8. Zachowaj wynik i liczniki,
następnie porażki. Skracaj najpierw listę sukcesów, potem nadmiarowe szczegóły
błędów. Zarezerwuj miejsce na liczbę pominiętych wpisów, zamknięcie sekcji
i odnośnik do pełnego artefaktu. Sekcja rozwijana nadal zajmuje miejsce.
W innym CI użyj jego widoku wyników lub dołącz Markdown
jako artefakt z zachowaniem tych samych warunków wykonania.

## Rekomendacje dotyczące artefaktów i kontroli

- Nadaj nazwę według wzoru `tests-<job>-<wariant>-<shard>-<run>-<attempt>`.
  Dwa warianty tego samego przebiegu mogą zapisać `tests-e2e-linux-1-42-1`
  i `tests-e2e-macos-1-42-1`. Przy ponowieniu pierwszego użyj `tests-e2e-linux-1-42-2`.
  Sprawdź kompletność części przed scaleniem. Sumuj rozłączne fragmenty,
  pokazuj oddzielnie te same testy w różnych środowiskach. Brak części oznacz
  jako niepełny wynik. Zasady przekazywania opisuje [graf jobów](github-actions.md).
- Publikuj tylko wybrane pliki. Ustal czas retencji i dostęp. Sprawdź logi,
  HTML, trace i zrzuty pod kątem danych użytkowników, nagłówków i sekretów.
  Pomiń niebezpieczne załączniki. Odsyłaj tylko do potwierdzonych artefaktów.
- Używaj nazw względnych względem katalogu projektu. Odrzuć ścieżki wychodzące
  poza niego. Z nazw przypadków usuń dane wrażliwe i podziały wierszy.
  Koduj znaki HTML i składnię Markdown, w tym pionowe kreski w tabelach.
  Nie wstawiaj surowych nazw do poleceń powłoki.

### Nazwa przypadku w komórce tabeli

Przykładowe wejście zawiera dwie linie i syntetyczny znacznik danych prywatnych.

```text
Koszyk | <b> `cena`
*rabat* [PRYWATNE]
```

Najpierw zastąp pola wrażliwe bezpieczną etykietą według reguł projektu.
Gdy nie możesz bezpiecznie oczyścić nazwy, użyj numeru przypadku. Zamień
podziały wierszy na spacje i skróć tekst np. do 120 znaków z wielokropkiem.
Następnie w jednym przebiegu zamień znaki interpunkcyjne ASCII na numeryczne
encje HTML, w tym sam znak `&`. Dzięki temu nie przetworzysz ponownie
wygenerowanych encji. Wstaw wynik jako zwykłą treść komórki.

```text
Koszyk &#124; &#60;b&#62; &#96;cena&#96; &#42;rabat&#42; ukryto
```

### Przed wdrożeniem

- [ ] Porównaj liczniki z raportem po sukcesie, porażce, pominięciu i retry.
- [ ] Sprawdź cztery stany pliku, awarię startu oraz brak dostępu do zapisu.
- [ ] Potwierdź zachowanie kodu testów i blokadę publikacji po błędzie.
- [ ] Sprawdź niepełną macierz, anulowanie, długie nazwy i znaki specjalne.

## Metadane przykładów

Wzorce z repozytorium project-toolkit obejmują tabelę etapów w
`.github/workflows/ci.yml`, rozwijane wyniki w `scripts/check-evaluations.mjs`
i [tabelę Playwrighta](../assets/github-actions/scripts/ci/playwright-summary.ts).
Każdy z nich pokazuje konkretną konfigurację projektu.
