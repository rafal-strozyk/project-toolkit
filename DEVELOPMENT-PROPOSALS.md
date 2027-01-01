# Propozycje rozwoju project-toolkit

Materiał do omówienia przy planowaniu rozwoju. Priorytety i nakład są orientacyjne.
Przyjęcie propozycji do dokumentu nie oznacza zgody na implementację.

## Wysoki priorytet

### Ręczna adopcja offline

- **Problem i korzyść.** W próbach adopcji potwierdziliśmy weryfikację materiałów
  z checkoutu i z rozpakowanego wydania. Odbiorca bez sieci potrzebuje instrukcji
  wyboru materiałów, kopiowania, zapisu pochodzenia i przejścia tych kontroli offline.
- **Nakład i zależności.** Średni. Z wyprzedzeniem zapisać zaufane SHA-256 ZIP-a
  i manifestu z oficjalnego wydania. Offline zweryfikować manifest przed
  odczytem, oryginalny ZIP przed rozpakowaniem i osobno pliki skopiowane do
  projektu. Przejść całą próbę w projekcie tymczasowym.
- **Ryzyko i zgodność.** Suma i plik z tego samego niezaufanego źródła mogą
  wyglądać na zgodne. Instrukcja uzupełni dotychczasową adopcję i zachowa
  obecny format artefaktów.

### Synchronizacja przed rozpoczęciem pracy agenta

- **Problem i korzyść.** Nieaktualna lokalna referencja remote może ukryć
  rozbieżność historii. Wczesne wykrycie pozwoli uzgodnić sposób synchronizacji.
- **Nakład i zależności.** Mały. W skillu Git opisać kontrolę stanu roboczego,
  gałęzi i upstreamu oraz odświeżanie referencji w ramach uprawnień. Określić,
  czy lokalna gałąź jest przed, za lub rozeszła się ze zdalną.
- **Ryzyko i zgodność.** Przy braku dostępu lub upstreamu zgłosić ograniczenie.
  Przy rozbieżności zachować zmiany użytkownika oraz uzgodnić dalszą operację
  przed pull, merge, rebase, resetem lub stashem. Nie zmienia to formatu
  materiałów toolkitu.

## Średni priorytet

### Raport aktualizacji upstream

- **Problem i korzyść.** Nowa rewizja upstream sama nie wskazuje, które
  materiały toolkitu wymagają przeglądu. Raport ma pokazywać rzeczywiste zmiany.
- **Nakład i zależności.** Średni. Na podstawie przypiętych rewizji z
  [manifestu](upstream/manifest.json) porównywać importowane katalogi,
  referencje i licencje. Porządkować dodane, zmienione i usunięte pliki,
  rewizje i błędy dostępu. Zacząć od ręcznego uruchomienia, później rozważyć CI.
- **Ryzyko i zgodność.** Błąd dostępu nie może wyglądać na pusty raport.
  Snapshoty, rewizje i sumy pozostają przypięte do czasu osobnej aktualizacji
  zgodnej z [procedurą upstream](skills/knowledge-maintenance/references/upstream.md).

### Skill raportowania testów w CI/CD

- **Problem i korzyść.** Skill `ci` opisuje bramki, zależności jobów i
  przechowywanie artefaktów, ale nie daje agentowi wystarczająco jawnego,
  ogólnego wzorca tworzenia czytelnego raportu testów w `GITHUB_STEP_SUMMARY`
  ani jego odpowiednika w innym systemie CI. Agent powinien móc na tej
  podstawie zaprojektować raport dopasowany do projektu, a nie kopiować
  bezrefleksyjnie wariant Playwrighta.
- **Nakład i zależności.** Średni. Rozszerzyć istniejący skill `ci` o osiągalną
  z jego wejścia referencję, np. `skills/ci/references/test-reporting.md`.
  Referencja ma być neutralna względem runnera i narzędzia testowego oraz
  zawierać: (1) cel i granice krótkiego summary, logu i artefaktu; (2) model
  raportu joba z tabelą etapów, statusem `passed`, `failed`, `skipped`,
  `cancelled` i informacją o wyniku końcowym; (3) model raportu testów z
  `total`, `passed`, `failed`, `skipped`, `todo`, `flaky`, błędami uruchomienia
  i czasem; (4) wzorzec `<details>/<summary>` dla listy plików i przypadków;
  (5) zasady raportowania po błędzie, w tym zachowanie raportu bez zmiany kodu
  wyjścia testów; (6) wybór między summary, JUnit/innym raportem maszynowym
  oraz artefaktem HTML, trace, screenshotów lub logów; (7) sposób adaptacji do
  istniejącego JSON/JUnit/reportera zamiast wymuszania nowego formatu;
  (8) minimalny pseudokod lub przykłady Markdowna i konfiguracji CI.
  W referencji wyraźnie oddzielić wymagania technologii, konwencje toolkitu i
  rekomendacje. Uwzględnić macierz jobów, retry/flaky, brak raportu,
  `failure`/`skipped`/`cancelled`, unikalne nazwy artefaktów oraz neutralne,
  względne ścieżki bez sekretów i rzeczywistych ścieżek lokalnych.
  Zainspirować się, lecz nie kopiować bez uzasadnienia, obecnym
  [`ci.yml`](.github/workflows/ci.yml), tabelą i sekcjami rozwijanymi w
  [`check-evaluations.mjs`](scripts/check-evaluations.mjs) oraz tabelą
  Playwrighta w
  [`playwright-summary.ts`](skills/ci/assets/github-actions/scripts/ci/playwright-summary.ts).
  W opisie wskazać, że te trzy materiały są przykładami repozytorium, a nowa
  referencja ma umożliwiać agentowi zaprojektowanie lepszego wariantu dla
  Vitest, JUnit, Playwrighta lub innego reportera. Dodać link z
  `skills/ci/SKILL.md`; jeśli pojawi się nowy samodzielny skill, uzupełnić
  także `README.md` i `catalog.json`.
- **Ryzyko i zgodność.** Summary nie może maskować nieudanego joba, mylić
  braku raportu z sukcesem ani ujawniać sekretów. Raport ma pozostać użyteczny
  po przerwaniu i awarii, ale nie wolno obiecywać pól, których używany
  reporter nie dostarcza. Przed zakończeniem sprawdzić, że wszystkie linki są
  osiągalne, przykłady są zgodne z aktualnymi wersjami API i konfiguracją
  repozytorium, a zmiana przechodzi `pnpm validate:skills`, `pnpm format:check`
  i `pnpm lint:markdown`.

### Egzekwowanie zgód Git w środowiskach agentów

- **Problem i korzyść.** Instrukcje i lokalny hook nie zapewniają samodzielnie
  wymuszenia osobistej zgody przed commitem ani blokady pusha.
- **Nakład i zależności.** Średni. W izolowanym repozytorium porównać reguły
  poleceń, automatyczny przegląd zgód i warstwy uprawnień, w tym w Codexie
  osadzonym w PhpStormie. Sprawdzić działanie wewnątrz i poza sandboxem oraz
  przy alternatywnych sposobach uruchamiania Git.
- **Ryzyko i zgodność.** Wyniki zależą od integracji. Przed zmianą uprawnień
  lub ustawień użytkownika uzgodnić zakres i udokumentować potwierdzone granice
  egzekwowania reguł.

### Automatyczne sortowanie klas Tailwinda

- **Problem i korzyść.** Różna kolejność klas utrudnia przegląd zmian i powoduje
  zbędne różnice w kodzie. Rozszerzyć materiały Tailwinda i jakości kodu o
  deterministyczne sortowanie przez `prettier-plugin-tailwindcss`.
- **Nakład i zależności.** Średni. Przygotować konfigurację uwzględniającą
  arkusz wejściowy Tailwinda 4 i lokalne tokeny. Dla profilu, w którym ESLint
  odpowiada za Vue SFC i TypeScript, rozważyć regułę korzystającą z publicznego
  API sortera pluginu, bez formatowania całych plików Prettierem. Opisać obsługę
  `class`, `:class` i funkcji łączących klasy oraz jawne ograniczenia.
  Dodać przykład integracji z lint-staged: autofix konkretnych staged plików
  przez ESLint lub Prettiera zgodnie z przyjętym podziałem rozszerzeń,
  z osobną kontrolą kolejności bez zapisu w CI.
- **Ryzyko i zgodność.** Sprawdzić zgodność wersji Tailwinda, Prettiera i API
  sortera oraz brak konfliktów z regułami ESLinta. Zachować backup i częściowy
  staging lint-staged. Próby powinny obejmować klasy dynamiczne, warianty,
  cytowanie, idempotencję i brak zmian niezwiązanych z sortowaniem.
  Narzędzie proponować projektom korzystającym z Tailwinda, z zachowaniem
  ich istniejącej konfiguracji formatowania.

## Niski priorytet

### Materiały dla Codexa, Claude i Cursora

- **Problem i korzyść.** Odbiorcy potrzebują pomocy w konfiguracji agentów,
  instrukcjach projektowych, uprawnieniach, integracjach i diagnostyce.
- **Nakład i zależności.** Średni lub duży. Przejrzeć oficjalne materiały i
  skille upstream, w tym niedystrybuowany obecnie `openai-docs`. Wybrać
  import, własny skill lub referencję. Dla przyjętych materiałów uzupełnić
  katalog, README, pochodzenie i kontrole integralności.
- **Ryzyko i zgodność.** Funkcje i narzędzia agentów różnią się między
  środowiskami. Przed importem sprawdzić licencję, rewizję, wymagane
  narzędzia i samowystarczalność materiału.

### Wydania poprawkowe ze starszej linii

- **Problem i korzyść.** Po wydaniu `v1.1.0` może pojawić się potrzeba
  wypuszczenia poprawki dla `v1.0.0` bez przenoszenia nowych funkcji do tej linii.
- **Nakład i zależności.** Średni, przy pierwszej takiej potrzebie. Przykładowo
  utworzyć `release/1.0.x` od `v1.0.0`, zmergować poprawkę przez PR i
  otagować sprawdzony commit jako `v1.0.1`. Rozszerzyć CI i kontrolę tagu,
  aby sprawdzała właściwą linię wydania.
- **Ryzyko i zgodność.** Weryfikować, że poprawka spełnia zasady wydania PATCH.
  Gdy błąd występuje również na `main`, przenieść poprawkę osobnym PR-em.

## Propozycje zależne od wersji

### VeeValidate 5 i Zod 4

- **Problem i korzyść.** Obecne materiały korzystają z VeeValidate 4 i Zod 3.
  Próba migracji pokaże, czy Zod 4 zachowuje kontrakt formularzy z przykładów.
- **Nakład i zależności.** Średni, po stabilnym wydaniu VeeValidate 5.
  Zweryfikować wartości domyślne, oznaczenia
  wymaganych pól i błędy formularzy oraz przykłady Orval i kontraktów API.
  Po udanej próbie zaktualizować skille, przykłady, lockfile’e i listę wersji.
- **Ryzyko i zgodność.** Zmiana głównych wersji może zmienić kontrakt istniejących
  formularzy. Opisać wymagania migracji i zakres zgodności.
  [Przewodnik migracji VeeValidate](https://vee-validate.logaretm.com/v5/guide/migration/).

### Kontrola deklaracji ESLinta po aktualizacji Antfu

- **Problem i korzyść.** Antfu 10.0.0 zgłasza błędy w deklaracjach. Ponowienie
  próby bez `skipLibCheck` pozwoli ocenić powrót do pełniejszej kontroli typów.
- **Nakład i zależności.** Mały po aktualizacji Antfu. Uruchomić
  [kontrole biblioteki](README.md#sprawdzenie) na nowej wersji.
- **Ryzyko i zgodność.** Mogą ujawnić się błędy innych deklaracji. Ocenę
  zgodności oprzeć na wynikach całej kontroli, także dla przykładów.
