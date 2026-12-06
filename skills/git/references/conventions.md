# Nasze zasady commitowania

Obowiązuje po przyjęciu przez projekt. Łączy konwencje wiadomości z granicami uprawnień; nie są to wymogi Git.

## Granice uprawnień

- **Nigdy nie wykonuj push.** Nie publikuj commitów, branchy ani tagów,
  również przez API, narzędzia integracyjne lub automatyzację. Publikację
  wykonuje użytkownik; zgoda na commit nigdy nie oznacza zgody na push.
- **Nigdy nie wykonuj commita bez wyraźnej zgody użytkownika na wykonanie
  konkretnego, aktualnego planu.** Najpierw pokaż proponowane wiadomości,
  zakresy i podział zmian, potem zakończ odpowiedź i poczekaj na decyzję.
- Polecenia „commit”, „zacommituj” lub „zrób commita” wydane przed
  przedstawieniem konkretnego planu oznaczają przygotowanie propozycji.
  Nie zatwierdzają planu, który dopiero przedstawisz. Pokaż go, zakończ
  odpowiedź i poczekaj na osobną, wyraźną akceptację wykonania.
  Polecenie „push” nie uchyla przyjętej tu zasady publikowania przez użytkownika.
- Nie interpretuj samego „okej”, potwierdzenia zrozumienia, dalszego pytania,
  zgody na edycję dokumentacji ani braku sprzeciwu jako polecenia wykonania
  commitów. Zgoda musi jednoznacznie dotyczyć ich wykonania, np.
  „zatwierdzam te dwa commity, wykonaj je”. Przy niejasnej odpowiedzi nie
  commituj; poproś o jednoznaczną decyzję.
- Nowa seria lub zmiana zakresu, podziału, tematu, body albo stopek wcześniej przedstawionego planu wymaga nowej
  propozycji i wyraźnej akceptacji. Nie rozszerzaj zgody na kolejne prace.
- Nie cofaj, nie poprawiaj przez amend ani nie przepisuj istniejących commitów
  bez osobnej, wyraźnej zgody na konkretną operację. Dotyczy to również
  naprawiania własnego commita wykonanego bez zgody.

## Nowy commit czy przebudowa serii

Dobierz sposób zapisu do celu zmian oraz stanu historii, zamiast zawsze
zachowywać lub zawsze przepisywać wcześniejsze commity:

- Nowa, odrębna zmiana zwykle oznacza nowy commit.
- Dla lokalnej, niewypchniętej serii można zaproponować przebudowę, jeśli poprawia
  podział celów, wiadomości lub kompletność zmian. Można włączyć późniejsze
  ustalenia do odpowiadającego im commita. Nie jest to zgoda na wykonanie operacji.
- Dla historii opublikowanej lub współdzielonej preferuj nowy commit z poprawką.
  Ewentualne przepisanie wymaga osobnego uzgodnienia wpływu na innych użytkowników.
  Zakaz push obowiązuje niezależnie od wybranej strategii.

Sprawdź stan historii przed rekomendacją. Sam fakt, że agent nie wykonał push,
nie dowodzi, że użytkownik nie opublikował commitów. Jeśli nie można ustalić
tego z dostępnych informacji, wyjaśnij tę niewiadomą przed zmianą historii.

Plan przebudowy musi wskazywać zastępowane commity, punkt powrotu, operację
(np. reset lub rebase), sposób zachowania wszystkich zmian i możliwość
przywrócenia poprzedniego stanu. Przedstaw też pełny plan nowych commitów.
Poczekaj na wyraźną zgodę obejmującą zarówno zmianę historii, jak i wykonanie
opisanej serii. Nie używaj operacji odrzucających zmiany do przebudowy serii.

Wycofany lub zastąpiony plan jest nieaktualny. Przedstaw aktualną propozycję
i poczekaj na jej akceptację; nie wykonuj poprzedniej na podstawie dawnej rozmowy.

## Amend, rebase i zmiana historii

Amend służy dopracowaniu ostatniego commita o tym samym celu; rebase może
przenieść lub uporządkować serię na innej bazie. Dla nieopublikowanych zmian
mogą poprawiać historię, ale odrębne cele zwykle wymagają osobnych commitów.
Nie przedstawiaj przepisywania jako zwykłego „commita zmian”.

Przed operacją wyróżnij **AMEND — zastąpienie commita** albo **REBASE — zmiana
bazy lub serii**. Zgodnie z planem przebudowy powyżej podaj zakres/SHA, powód,
stan publikacji, wynikowe wiadomości i sposób powrotu; dla rebase także gałąź,
obecną i docelową bazę oraz planowane squash/reword/drop, jeśli występują.
Wyjaśnij, że zastępowane commity otrzymają nowe SHA (także przy amend --no-edit).
Zgoda na nowy commit nie upoważnia do amend/rebase. Wymagana jest wyraźna
akceptacja konkretnej operacji i jej skutków.

Dla opublikowanej lub współdzielonej historii dodaj **osobne, szczególnie
widoczne ostrzeżenie: ZMIANA OPUBLIKOWANEJ HISTORII**. Wskaż remote/gałąź,
wpływ na współpracowników i ewentualną konieczność wymuszonej publikacji,
jeżeli nowa historia zastąpi obecną gałąź remote. Nie każdy rebase jej wymaga.
Sprawdź aktualny stan serwera; lokalny origin/branch może być nieaktualny.
Domyślnie preferuj nowy commit, uwzględnij ochronę gałęzi i uzyskaj zgodę
obejmującą konsekwencje zmiany wspólnej historii.

Podczas konfliktów zachowaj pracę innych osób. Nie pomijaj commitów ani nie
odrzucaj zmian tylko po to, by zakończyć rebase; pominięcie wymaga uzgodnionego
zakresu albo potwierdzenia, że zmiana jest już zachowana na nowej bazie.

Push wykonuje wyłącznie użytkownik. Przy objaśnianiu publikacji przepisanej
historii preferuj **--force-with-lease z konkretnym refem i sprawdzonym,
oczekiwanym SHA remote**, zamiast --force lub refspecu z +. Automatyczny fetch
IDE może osłabić lease bez jawnego SHA. Po odrzuceniu lease ponownie sprawdź
zmiany remote; nie przechodź automatycznie na force ani nie podmieniaj
oczekiwanego SHA tylko w celu uzyskania sukcesu.

Po operacji podaj stare i nowe SHA (lub mapowanie serii), wynik kontroli i stan
publikacji. Zgoda na edycję instrukcji nie upoważnia do zmiany historii repo.
Źródło: [git push — force-with-lease](https://git-scm.com/docs/git-push).

## Conventional Commits i historia repozytorium

Stosuj [Conventional Commits 1.0.0](https://www.conventionalcommits.org/en/v1.0.0/)
oraz poniższe konwencje projektowe. Specyfikacja określa strukturę wiadomości,
znaczenie `feat`/`fix` i oznaczanie breaking changes; dobór pozostałych typów,
język, zwięzłość i domyślne pomijanie scope/body to nasze ustalenia.

```text
type(scope)!: description

optional body

optional footer(s)
```

`scope`, `!`, body i stopki są opcjonalne. Zwykle wystarczy `type: description`.
Scope opisuje obszar kodu; dodaj go tylko wtedy, gdy ułatwia zrozumienie zakresu,
np. `fix(api): handle empty responses`. Nie dodawaj automatycznie emoji ani
identyfikatorów zadań.

Przed napisaniem wiadomości sprawdź `git log -15 --format=%s`, a w razie
potrzeby także historię zmienianego obszaru przez `git log -10 -- <ścieżki>`.
Dopasuj sposób opisywania zmiany do historii, z pierwszeństwem jawnych ustaleń
użytkownika. Nowe funkcjonalności zawsze oznaczaj **`feat:`**, nigdy `feature:`.
Historyczne `feature:` pozostaw bez zmian; ich obecność nie uzasadnia tworzenia
nowych takich wiadomości ani przepisywania wcześniejszych commitów.

### Wybór typu

| Typ        | Zastosowanie                                                     |
| ---------- | ---------------------------------------------------------------- |
| `feat`     | Nowa funkcjonalność                                              |
| `fix`      | Naprawa niepoprawnego działania                                  |
| `refactor` | Przebudowa kodu bez dodawania funkcji lub naprawiania błędu      |
| `docs`     | Dokumentacja                                                     |
| `style`    | Wyłącznie formatowanie kodu, bez zmiany działania lub wyglądu UI |
| `test`     | Dodanie lub zmiana testów                                        |
| `build`    | Zależności i konfiguracja budowania                              |
| `ci`       | Konfiguracja automatyzacji CI                                    |
| `perf`     | Poprawa wydajności                                               |
| `chore`    | Pozostałe prace utrzymaniowe niepasujące do powyższych           |

Typ opisuje główny cel całego commita. Testy dodane razem z funkcją nie zmieniają
jej typu na `test`. `style` nie oznacza zmian wyglądu strony: naprawa layoutu
to zwykle `fix`, a przeniesienie istniejących styli do Tailwinda to zwykle
`refactor`. Nie używaj ogólnego `chore` do ukrywania niezależnych celów;
rozbij je na spójne commity.

### Temat i body

- Pisz po angielsku, małą literą, w formie polecenia (`add`, `fix`, `remove`),
  bez końcowej kropki. Temat nazywa konkretny rezultat, np. `docs: add commit guidelines` lub
  `refactor: migrate hero styles to tailwind`.
- Pisz zwięźle, najlepiej do około 72 znaków całego tematu. To wskazówka,
  nie powód do utraty konkretu. Unikaj ogólników takich jak `update files`.
- Ułóż temat tak, aby sam wystarczająco wyjaśniał cel i rezultat commita.
  Najpierw doprecyzuj temat lub podziel niezależne zmiany, zamiast dopisywać
  body do ogólnej wiadomości. Nie upychaj w temacie listy niepowiązanych celów.
- Domyślnie wystarcza temat. Body po pustej linii dodaj tylko dla istotnego
  powodu zmiany, ograniczenia albo konsekwencji, których nie wyjaśnia temat
  i diff. Nie powtarzaj listy plików, przebiegu pracy ani raportu testów.
- Opisuj wyłącznie faktyczny zakres commita; nie deklaruj ukończenia UI
  ani migracji, jeżeli zmiana dotyczy tylko instrukcji lub części implementacji.

### Breaking changes i stopki

Zmianę faktycznie łamiącą kompatybilność oznacz `!` bezpośrednio przed dwukropkiem,
np. `feat(api)!: require a parent profile for bookings`. Wyjaśnij zerwanie
kompatybilności w temacie; jeśli wymaga dodatkowego opisu, dodaj po pustej linii
stopkę `BREAKING CHANGE: <opis>`. Specyfikacja dopuszcza samą taką stopkę zamiast
`!`; w projekcie preferujemy widoczne `!`, również gdy stopka jest potrzebna.
Breaking change może wystąpić przy dowolnym typie, nie tylko `feat`.

Nie dodawaj `!` dla samego refaktoru lub zmiany implementacji, która zachowuje
uzgodnione zachowanie i kontrakty. Stopki są osobną częścią wiadomości, nie body;
pełną treść każdej z nich przedstaw do akceptacji tak samo jak temat i body.

## Przygotowanie zakresu

Sprawdź `git status --short`, `git diff` i `git diff --cached`, uwzględniając
również nowe pliki. Jeden commit powinien realizować jeden spójny cel;
powiązany kod, testy i dokumentacja mogą należeć do tej samej zmiany.
Niezależne cele rozdziel. Przy propozycji commitów i przed ich wykonaniem
dobierz liczbę commitów do rzeczywistego diffu, także gdy użytkownik używa
liczby pojedynczej „commit zmian”. Dla kilku celów zaproponuj serię: osobny
krótki temat i zakres plików lub fragmentów dla każdego commita. Podział wynika
z celu zmian, nie z liczby plików; nie rozbijaj jednej spójnej zmiany sztucznie.
Wspólny plik może wymagać podziału na fragmenty, np. zmiana zasad migracji
i niezależne dodanie skilla do indeksu. Samodzielnie rozpoznaj taki przypadek
i przypisz poszczególne zmiany do odpowiednich commitów; plik nie jest
niepodzielną jednostką commita. Stosuj staging fragmentów, a gdy jeden hunk
łączy różne cele, podziel go lub przygotuj precyzyjny patch dla indeksu.
Pozostałe zmiany zachowaj w working tree do kolejnych commitów, bez cofania
ich ani tymczasowego nadpisywania pliku. Po każdym stagingu sprawdź zarówno
`git diff --cached`, jak i pozostały `git diff`.
Każdy commit powinien być zrozumiały
i poprawny samodzielnie, z uwzględnieniem wcześniejszych commitów serii.
Gdy użytkownik wyraźnie zatwierdził wykonanie aktualnej serii, wykonaj ją kolejno,
sprawdzając zakres każdego commita zamiast łączyć całą pracę w jeden.
Przy migracji zachowaj podział etapów uzgodniony w projekcie.

Dodawaj do indeksu konkretne ścieżki lub fragmenty (`git add -- <ścieżki>`,
`git add -p`). Nie używaj zbiorczego `git add .`, `git add -A` ani `git commit -a`.
Zachowaj wcześniejsze zmiany użytkownika, także staged; nie dołączaj ich
automatycznie ani nie cofaj ich stagingu. Gdy ich zakres uniemożliwia izolację
zamówionego commita, wyjaśnij konkretną kolizję i ustal zakres z użytkownikiem.

Przed commitem przejrzyj ostateczne `git diff --cached` i wykonaj
`git diff --cached --check`. Dobierz kontrole do zmiany z konfiguracji i instrukcji projektu. Dla samych
instrukcji zwykle wystarczą formatowanie oraz dostępny walidator dokumentacji;
nie uruchamiaj testów aplikacji bez potrzeby.

Punkt wyjścia do rekomendacji agenta, dostosowywany do ryzyka i istniejących komend:

| Rodzaj zmiany                      | Sugerowane kontrole                                                     |
| ---------------------------------- | ----------------------------------------------------------------------- |
| Dokumentacja                       | Formatowanie, lokalne odnośniki i dostępny walidator dokumentacji       |
| Kod JS/TS                          | Lint, kontrola typów, jeśli skonfigurowana, oraz właściwe testy         |
| Konfiguracja buildu lub zależności | Zgodność konfiguracji i build oraz testy zależne od zmiany              |
| UI i przebieg użytkownika          | Właściwe testy komponentów/E2E; kontrola wyglądu, gdy zmiana go dotyczy |

Sprawdź rzeczywiste komendy, zaproponuj adekwatny zakres i wyjaśnij istotne
pominięcia. Nie powtarzaj wykonanych kontroli bez nowych zmian, błędów lub innych
powodów do ponowienia. Samo istnienie tabeli nie wymaga uruchamiania każdej kontroli.

Gdy projekt potrzebuje hooka pre-commit i nie ma własnego rozwiązania, zaproponuj
Husky + lint-staged: lintowanie i formatowanie staged plików, z zachowaniem backupu
oraz ochrony częściowego stagingu. Jako punkt wyjścia pełne testy, typecheck i build
uruchamiaj osobno lub w CI; istniejące decyzje projektu mają pierwszeństwo.
Szczegóły konfiguracji dobieraj z osobno wybranego skilla code-quality.
Propozycja nie jest zgodą na instalację lub zmianę hooków.

W Vue można zaproponować rozdzielenie kontroli SFC: ESLint dla template/script,
Prettier dla zawartości bloków style. Uwzględnij przyjętą konfigurację; nie kieruj
całego SFC równolegle do Prettiera. Skrypt wariantu Vue w code-quality obsługuje
obecnie bloki SCSS, nie każdy język styli. Opis i integracja z lint-staged pozostają
przy code-quality; agent sprawdza zakres przed zaproponowaniem tego rozwiązania.

Jeśli projekt używa Husky i lint-staged, zachowaj jego konfigurację. Nie obchodź
hooków przez `--no-verify` lub `HUSKY=0`. Po ich błędzie popraw przyczynę,
ponownie sprawdź staged diff i wykonaj zwykły commit. Uwzględnij poprawki
formatterów; nie powtarzaj bez zmian próby, która nadal ma tę samą blokadę.

## Akceptacja planu, wykonanie i raport

Decyzją użytkownika przed wykonaniem commitów przedstaw konkretny plan
z wszystkimi szczegółami istotnymi dla oceny i poczekaj na jego akceptację.
Przed wykonaniem pierwszego commita przedstaw całą proponowaną serię `n`
commitów, ze szczegółami każdego z nich. Nie przedstawiaj kolejnych commitów
dopiero po wykonaniu wcześniejszych; najpierw uzyskaj wyraźną zgodę na
wykonanie całej opisanej serii.
Dla każdego commita pokaż:

- Kolejność w serii i dokładny temat wiadomości.
- Pełne proponowane body albo jednoznaczne „bez body” oraz pełne stopki albo
  „bez stopek”. Domyślnie proponuj sam wystarczający temat; nie dodawaj później
  niewymienionych dopisków ani trailerów.
- Cel, rzeczywisty zakres zmian i przypisane pliki; dla plików dzielonych między
  commity opisz konkretne fragmenty i przyporządkowanie do commitów. Podaj
  fragmenty diffu lub numery linii, jeśli są potrzebne do jednoznacznej oceny
  podziału, również gdy różne linie tego samego hunka trafiają do różnych commitów.
- Istotne zależności, ograniczenia lub ryzyka oraz zmiany pozostające poza serią,
  jeśli występują. Udostępnij odpowiedni diff lub jego fragmenty, gdy sam opis
  nie wystarcza do oceny.
- Wynik wykonanych kontroli i istotne niewykonane kontrole. Wspólny wynik
  dla całej serii można podać raz.

Samo polecenie przygotowania zmian lub propozycji commitów nie jest akceptacją
planu ich wykonania. Po przedstawieniu planu zakończ odpowiedź i poczekaj
na wyraźne zatwierdzenie wykonania.

Po zatwierdzeniu wykonaj wyłącznie opisany zakres, z dokładnie zaakceptowanym
tematem (w tym scope i `!`), body i stopkami lub bez nich, jeśli tak uzgodniono.
Nie zmieniaj samodzielnie zakresu, podziału, tematu, body ani stopek po akceptacji. Każdą potrzebną zmianę tych
ustaleń przedstaw ponownie i poczekaj na jej zatwierdzenie przed commitem.

Wyraźna zgoda na wykonanie całej aktualnej serii obejmuje jej wymienione commity;
nie wymaga osobnego pytania przed każdym z nich. Zgoda na sam pomysł, wiadomość
lub sposób podziału nie jest zgodą na wykonanie. Obowiązują granice uprawnień
z początku tego skilla, w tym bezwzględny zakaz push.

Po sukcesie sprawdź `git log -1 --format=fuller --stat` i `git status --short`.
Podaj krótki hash i temat, wynik istotnych kontroli oraz ewentualne pozostałe
zmiany. Jeśli przygotowano tylko propozycję wiadomości, nie raportuj jej jako
wykonanego commita.
