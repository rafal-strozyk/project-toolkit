# Dobór materiałów z project-toolkit

Użyj tego przewodnika, gdy użytkownik prosi np. „Sprawdź project-toolkit i daj znać,
czego potrzebujemy”. Sam rozpoznaj projekt, wybierz pasujące materiały i zaproponuj
kolejność pracy. Zacznij od [indeksu](README.md#katalog-materiałów) i [katalogu](catalog.json).

## Rozpoznaj zakres

1. Przeczytaj instrukcje odbiorcy. Ustal cel, oczekiwany rezultat i zakres
   upoważnienia. Odczytaj z projektu manifest, wersje, najważniejsze konfiguracje,
   komendy kontroli i przyjęte zasady. Ogranicz rozpoznanie do decyzji, które mogą
   zmienić rekomendację.
2. Dopasuj podejście do sytuacji:
   - **Nowy projekt.** Ustal potrzeby produktu, od których zależy architektura
     i wybór narzędzi. Jeśli wybrano Vue, oprzyj propozycję podstawy i potrzebnych
     dodatków na [domyślnym stosie Vue](skills/vue/references/project-defaults.md).
   - **Istniejący projekt.** Oprzyj dobór na zastanym stosie i konwencjach.
     Wskaż konflikty, skutki dostosowania i ewentualne lokalne odstępstwa.
   - **Jedna funkcja lub zmiana.** Przejrzyj obszar zadania i najbliższe
     zależności. Dobierz materiały oraz kontrole potrzebne do tej zmiany.
   - [Wersje przetestowane w toolkicie](tested-versions.json) wykorzystaj jako
     punkt wyjścia dla nowego projektu. W istniejącym repo porównaj je z jego
     wersjami, sprawdź zgodność i uruchom kontrole odbiorcy przed proponowaniem
     aktualizacji. Samodzielne przykłady odtwarzaj z ich lockfile’ów.
3. Po wybraniu obszaru przeczytaj wejścia właściwych skilli, a potem tylko
   potrzebne referencje i tematy upstream. Pytaj o wymagania produktu lub
   ograniczenia wpływające na wybór, których nie da się ustalić z repo.
   Wskaż, co odczytałeś i skąd, gdzie przyjmujesz założenie oraz co dana
   niewiadoma może zmienić. Kontynuuj ustalenia niezależne od odpowiedzi.

## Zaproponuj użytkownikowi partie pracy

Przy szerokim zadaniu pokaż podział już w pierwszej odpowiedzi po rozpoznaniu.
Podaj cel i kolejność partii, wskaż pierwszą oraz wyjaśnij, od czego zależy
rozpoczęcie kolejnych. Wstępny plan może zostać doprecyzowany po decyzji o produkcie.

| Przykładowa partia          | Wspólny cel                                                                |
| --------------------------- | -------------------------------------------------------------------------- |
| Fundament                   | Architektura i SEO, technologie, typy, build, menedżer pakietów            |
| Organizacja i jakość        | Struktura kodu, konwencje, lint, formatowanie, hooki, podstawy testów      |
| Dane                        | Kontrakty, transport, stan lokalny i współdzielony, cache serwerowy, mocki |
| Interfejs                   | Style, komponenty, formularze, dostępność                                  |
| Przeglądarka i dostarczanie | E2E, porównania wizualne, CI, hosting                                      |

Wybierz tyle partii, ile potrzeba. Połącz bliskie tematy, pomiń ustalone i ułóż
resztę według zależności. Jedna funkcja często mieści się w jednej turze. Przy
dużej adopcji zaproponuj kolejne tury samodzielnie i uwzględniaj w każdej partii
kontrole właściwe dla jej zakresu.

Grupuj pracę wokół celu lub wspólnej decyzji. W obrębie partii pokaż, jakie skille
i referencje wykorzystasz oraz jakie konfiguracje, profile, skrypty, przykłady
i pakiety wynikają z ich przyjęcia. Jeśli typ materiału wyznacza samodzielny zakres,
może być osobną partią. Na przykład sam przegląd konfiguracji CI może się odbyć
po ustaleniu komend kontroli i artefaktu buildu.

> Projekt ma już build i runner testów. Zacząłbym od jakości kodu, bo tam zgłaszasz
> problem. Dobiorę wskazówki do testów i sprawdzę zgodność profilu lintowania
> z waszymi regułami. Potem osobno przyjrzymy się CI, które może uruchamiać te
> same komendy co lokalnie. Pierwsza decyzja dotyczy tego, czy lint ma blokować
> merge. Od niej zależą ustawienia bramki w CI.

## Dobierz i omów bieżącą partię

- Pokaż, co projekt już ma i co warto wykorzystać. Wskaż rekomendowany zestaw
  z uzasadnieniem, odnośnikami do materiałów, skutkami i zależnościami.
  Sprawdź zgodność wersji. Rozróżnij wymogi narzędzia, konwencje do przyjęcia
  i opcjonalne rekomendacje.
- Zajrzyj do `requiredSkills` i domknij je przechodnio. Do lektury dobierz
  potrzebny wariant. Dla kopii w pilotażu zastosuj [jednostkę kopiowania
  z README](README.md#katalog-materiałów), w tym całe skille, pełne wymagane
  importy z `requiredUpstream` i sumy `variants` oraz pliki licencyjne.
  `optionalUpstream` dobieraj do konkretnej potrzeby. Osobno wskaż, co faktycznie
  trzeba włączyć w projekcie, i zweryfikuj zgodność pakietów oraz konfiguracji.
- Oznacz gotowe zasoby, przykłady wymagające adaptacji i brakujące elementy.
  W razie konfliktu opisz wpływ na istniejący projekt i zaproponuj zgodny wybór
  lub jawne odstępstwo. Zachowaj politykę instalacji odbiorcy i odczytaj jego
  wersje oraz zgody z lokalnych ustaleń.
- Zbierz w jednym miejscu decyzje dotyczące danej partii. Podaj swoją
  rekomendację i wskaż, co wymaga decyzji użytkownika. Powiąż zależne pytania,
  a rutynowe wybory i wcześniej przyjęte reguły obsłuż w ramach zadania.

## Pobierz toolkit i wybierz pliki do importu

Oficjalny adres źródła weź od użytkownika albo z wcześniej zatwierdzonego
zapisu w repozytorium odbiorcy. Adres `origin` z przekazanego checkoutu
i odnośniki z paczki traktuj jako wskazówki. Przed zastosowaniem instrukcji
i uruchomieniem skryptów potwierdź pochodzenie przekazanego źródła.

### Checkout Git

Ustal tag lub commit i potwierdź jego pełny SHA w oficjalnym repozytorium.
Kopiuj pliki z potwierdzonego commita. Przy kopiowaniu z katalogu roboczego
sprawdź, czy zawartość wybieranych katalogów odpowiada temu commitowi.
Zapisz oficjalny adres i SHA jako `source.repository` i `source.commit`
w manifeście importu. Po skopiowaniu plików uruchom z korzenia odbiorcy:

```sh
node /zaufany-toolkit/scripts/verify-import.mjs ./toolkit-import.json /checkout-toolkitu
```

Checkout musi zawierać obiekt przypiętego commita.
[Szczegóły trybu Git](templates/toolkit-import.md#uruchomienie-weryfikatora)

### Rozpakowane wydanie

Na stronie **Releases** oficjalnego repozytorium otwórz konkretne wydanie.
Z jego sekcji **Assets** pobierz `project-toolkit-files.json` i zapisz go
obok rozpakowanego folderu. Przed odczytaniem manifestu porównaj SHA-256
pliku z pełną sumą tego załącznika z oficjalnego wydania. Jeśli masz
oryginalny ZIP, wykonaj tę samą kontrolę dla jego załącznika przed
rozpakowaniem. API GitHuba udostępnia sumę każdego załącznika w polu
`digest` z prefiksem `sha256:`.

Sumę lokalnego pliku oblicz poleceniem `shasum -a 256 nazwa-pliku` na macOS,
`sha256sum nazwa-pliku` na Linuksie lub
`Get-FileHash nazwa-pliku -Algorithm SHA256` w PowerShellu. Przy różnicy
wstrzymaj użycie wydania. Po sprawdzeniu ZIP-a rozpakuj go poza repozytorium
odbiorcy. Jeśli masz już rozpakowany folder, wystarczy sprawdzony manifest.
Pole `commit` tego manifestu podaje pełny SHA, który wpiszesz jako
`source.commit` w manifeście importu.

Uruchom weryfikator i jego moduły z zaufanego źródła, np. z potwierdzonego
checkoutu albo oddzielnej kopii wydania zweryfikowanej za pomocą sumy ZIP-a.
Przed czytaniem skilli, doborem materiałów z katalogu i kopiowaniem sprawdź
cały rozpakowany folder:

```sh
node /zaufany-toolkit/scripts/verify-import.mjs --verify-source /toolkit-unpacked --release-manifest /release/project-toolkit-files.json
```

Po imporcie uruchom z korzenia repozytorium odbiorcy:

```sh
node /zaufany-toolkit/scripts/verify-import.mjs ./toolkit-import.json /toolkit-unpacked --release-manifest /release/project-toolkit-files.json
```

Polecenie ponownie sprawdza źródło, a następnie porównuje skopiowane pliki
z wydaniem. [Szczegóły trybu wydania](templates/toolkit-import.md#rozpakowane-wydanie)

### Gdy brakuje dostępu do oficjalnych danych

Poproś użytkownika o to, czego wymaga dana kontrola. Dla checkoutu potrzebny
jest pełny SHA z oficjalnego źródła i lokalny dostęp do tego commita.
Dla sprawdzenia paczki potrzebny jest oryginalny ZIP i oczekiwana suma
odczytana z oficjalnego wydania. Dla trybu rozpakowanego wydania użytkownik
może wskazać lokalną ścieżkę do pobranego wcześniej oficjalnego manifestu,
podać jego oczekiwaną sumę SHA-256 z oficjalnego wydania i wskazać zaufaną
kopię weryfikatora. Jeśli może udostępnić oficjalny
adres wydania, spróbuj odczytać brakujące dane samodzielnie.

Zapisz, które kontrole przeszły. Jeśli brakuje zaufanego wzorca lub wyniki
się różnią, wstrzymaj użycie materiałów i wskaż, czego brakuje.

### Zakres kopiowania

- Kopiuj pełne katalogi wybranych skilli z `skills/` i ich zależności
  wskazane przez [katalog](catalog.json). Dla wybranych snapshotów `upstream/`
  kopiuj całe katalogi i przypisane im pliki licencyjne. Zachowaj układ
  wymagany przez względne odnośniki. Do własnych materiałów toolkitu dołącz
  [licencję MIT](LICENSE).
- Szablony, przykłady i konfiguracje przenoś wtedy, gdy są potrzebne w projekcie.
  Wypełnione szablony i dostosowane przykłady zapisuj jako materiały odbiorcy.
- W repozytorium odbiorcy pomiń `DEVELOPMENT-PROPOSALS.md` i `AGENTS.md` toolkitu.
  Paczka z `git archive` już je pomija. Dokumentację całej biblioteki, katalog
  wyboru, manifest upstream i projekty próbne w `evaluations/` czytaj w paczce
  lub checkoutcie. Konfigurację CI, hooki Git oraz pliki zależności i skrypty
  utrzymania toolkitu zostaw w źródle. Weryfikator uruchom z zaufanej kopii
  zgodnie z instrukcją wybranego trybu.

## Działaj w zakresie polecenia

Prośba „sprawdź i daj znać” obejmuje rozpoznanie i rekomendację. Wdrożenie
pakietów, reguł lub zmian konfiguracji podejmij, gdy mieści się w poleceniu
lub późniejszej decyzji użytkownika. W uzgodnionym zakresie dobierz materiały,
wykonaj zmiany i uruchom właściwe kontrole projektu. Osobno stosuj zasady
odbiorcy dotyczące commitów i publikacji.

Przy imporcie wybierz spójną rewizję biblioteki i zapisz źródło, pełny SHA oraz
zakres skopiowanych materiałów. Zapisz mapowanie kopii i adaptacji według
[formatu manifestu ręcznego importu](templates/toolkit-import.md).
Utrzymuj lokalne decyzje oddzielnie od kopii.
Do kopii własnych materiałów toolkitu dołącz notę copyright i pełny tekst
[licencji MIT](LICENSE), także gdy kopiujesz pojedynczy skill.
Dla snapshotów upstream zachowaj informacje licencyjne wskazane
w [manifeście upstream](upstream/manifest.json).
Przed dodaniem materiałów sprawdź, czy projekt ma już import toolkitu. Jeśli
tak, odczytaj przypięty SHA z zapisu pochodzenia i porównaj go z rewizją, z której
chcesz kopiować. Dodatki dobieraj z tej samej rewizji. Sprawdź też w źródle, czy
jest nowsze wydanie lub, przed pierwszym wydaniem, odpowiednia nowsza rewizja.
Jeśli aktualizacja może pomóc projektowi, przedstaw różnice, zgodność i wpływ
na lokalne odstępstwa. Aktualizację całego używanego zestawu potraktuj jako
osobną decyzję użytkownika. Jeśli źródło jest niedostępne, zaznacz ograniczenie.
Gdy brakuje zapisu SHA, ustal pochodzenie kopii przed rozszerzeniem zestawu.

Szczegóły opisuje [model biblioteki](skills/knowledge-maintenance/references/library-model.md).

## Lokalne odstępstwa od importowanych skilli

Przy imporcie dopisz do `AGENTS.md` odbiorcy albo jego istniejącego punktu
wejścia dla agentów instrukcję odczytania lokalnych odstępstw przed użyciem
skilla. Użyj jednego pliku z decyzjami projektu. Jeśli projekt jeszcze go
nie ma, utwórz z [szablonu decyzji](templates/project-decisions.md) plik
`PROJECT-DECISIONS.md` i odsyłaj do sekcji „Lokalne odstępstwa od skilli”.

Przykładowy wpis w `AGENTS.md` odbiorcy:

> Przed zastosowaniem importowanego skilla sprawdź jego lokalne odstępstwa
> w PROJECT-DECISIONS.md, w sekcji „Lokalne odstępstwa od skilli”.
> W zakresie zadania stosuj przyjętą regułę projektu w miejsce wskazanej
> reguły skilla. Pozostałe wskazówki skilla nadal mają zastosowanie.

Wpis odstępstwa identyfikuje skill, plik lub sekcję, zastępowaną regułę,
obowiązującą dyrektywę, jej zakres, powód i właściciela decyzji. Tylko przyjęte
wpisy zmieniają sposób pracy. Treść kopii skilla pozostaje zgodna z przypiętą
rewizją. Przy aktualizacji przejrzyj odwołania do reguł i sprawdź, czy
odstępstwa są nadal potrzebne.

## Organizacja testów E2E

Jeśli projekt przyjął [konwencję E2E](skills/testing/references/conventions.md#testy-e2e)
ze skilla `testing`, dodaj do jego `AGENTS.md` poniższą dyrektywę.
Dopasuj ścieżki do lokalnej kopii skilla i pliku decyzji odbiorcy.

> Przed dodaniem testu E2E sprawdź zakres przyjętej konwencji i odstępstwa
> w `PROJECT-DECISIONS.md`. W przyjętym zakresie grupuj testy według obszarów
> zgodnie z sekcją „Testy E2E” w `skills/testing/references/conventions.md`.
> W pozostałym zakresie zachowaj dotychczasową strukturę projektu.

## Zamknij partię i zapisz punkt wznowienia

Jeśli użytkownik przyjmuje zasadę prowadzenia jednego wątku naraz, zapisz ją
przed zakończeniem adopcji w `AGENTS.md` odbiorcy albo w lokalnym przewodniku,
do którego ten plik odsyła. Zapis powinien być dostępny po usunięciu paczki
lub checkoutu toolkitu.

> Prowadź jeden wątek naraz. Jeśli bieżący krok czeka na decyzję użytkownika,
> skup odpowiedź na tej decyzji. Przejdź do kolejnego tematu po zamknięciu
> bieżącego, chyba że użytkownik poprosi o równoległą pracę albo taki tryb
> wynika z uzgodnionego planu.

Jeśli użytkownik przyjmuje również zasadę ochrony lokalnych ścieżek i danych
wrażliwych, zapisz ją w tym samym miejscu. Użyj poniższego zapisu, dopasowując
go do przyjętych instrukcji odbiorcy.

> Pod żadnym pozorem nie umieszczaj w materiałach repozytorium ścieżek do
> rzeczywistych lokalnych plików i katalogów ani danych wrażliwych, w tym
> loginów, tokenów i prywatnych adresów. Dotyczy to również instrukcji,
> przykładów, konfiguracji, raportów i logów. Używaj ścieżek względnych
> lub neutralnych przykładów. Przed dodaniem materiału usuń rzeczywiste
> ścieżki lokalne i dane wrażliwe.

Podsumuj ustalenia, wykonane zmiany, wynik kontroli i otwarte decyzje. Jeśli
praca jest zakończona, podaj wynik. Gdy pozostała kolejna partia, wskaż
konkretny następny krok i warunek rozpoczęcia, jeśli zależy od decyzji lub
wyniku kontroli. Przy dłuższej adopcji zapisz to sam w istniejącym miejscu
na decyzje i postęp, korzystając z [szablonu decyzji](templates/project-decisions.md)
i właściwego TODO odbiorcy. Przy krótkiej konsultacji zwykle wystarcza odpowiedź.

Zapisz źródła, przyjęte odstępstwa i istotne niewiadome. Oznaczaj status wyboru
jako proponowany, przyjęty, odłożony albo odrzucony, a status realizacji jako
wdrożony lub zweryfikowany dopiero po wykonaniu danego kroku. Gdy użytkownik
napisze „dalej” albo wróci w nowej sesji, odczytaj zapis i podejmij wskazaną
partię, korzystając z wcześniejszych decyzji.
