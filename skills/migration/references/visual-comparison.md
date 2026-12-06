# Porównania wizualne źródło–A–B z Playwright

Czytaj podczas migracji wymagającej porównania wyglądu, gdy agent proponuje
wariant A/B lub projekt już go przyjął. [Procedura A/B](visual-ab.md) określa
kolejność i odbiór; tutaj znajduje się sposób zebrania dowodów. Te porównania
nie są eksperymentem produktowym A/B na grupach użytkowników.

## Dobór i zasoby

Agent rozpoznaje istniejący Playwright, źródło i kryteria wizualne. Proponuje
ujęcia, viewporty, stany, sposób przygotowania danych oraz komplet materiałów.
Nie wymaga od użytkownika wyboru poszczególnych skryptów. Zachowuje dotychczasowe
ustalenia projektu; instalacja narzędzi wymaga zakresu upoważnienia i zgodności
z jego polityką zależności. Sam wariant nie wymaga Vue, Pinia ani MSW.

Skopiuj razem pięć plików do katalogu prób wizualnych odbiorcy, np. tests/visual/:

- [comparison.config.ts](../assets/visual-comparison/comparison.config.ts) — trasy,
  ujęcia, gotowość ekranu, hook przygotowania stanu, selektory, viewporty i katalogi;
- [playwright.visual.config.ts](../assets/visual-comparison/playwright.visual.config.ts)
  — osobny przebieg Playwright, poza funkcjonalnymi E2E;
- [compare.visual.ts](../assets/visual-comparison/compare.visual.ts) — zrzuty,
  metadane, geometria, kontrola dowodów i macierz porównań;
- [evidence-paths.ts](../assets/visual-comparison/evidence-paths.ts) — kontrola
  rozłączności katalogów, także z outputem runnera, zanim Playwright może go wyczyścić;
- [compare-images.ts](../assets/visual-comparison/compare-images.ts) — porównanie
  dokładnych wartości kanałów RGB.

Wymagane środowisko: Node i TypeScript zgodne z projektem oraz @playwright/test
ze zgodnym Chromium. Przykład sprawdzono na Node 26.13.1, TypeScript 6.0.3
oraz @playwright/test 1.65.0. Nie jest to wymóg tych wersji dla każdego odbiorcy.
Nie ma nowych zależności do parsowania PNG; dekodowanie i diff odbywają się
w osobnej stronie Chromium przez Canvas.

## Przygotowanie konfiguracji

- Podane localhost URL, viewporty, locale, timezone i selektory są przykładowe.
  Ustal je dla projektu. Katalogi dowodów są liczone względem katalogu roboczego;
  uruchamiaj polecenia z korzenia repozytorium. Katalogi źródła, A, B i runnera muszą być rozłączne,
  również po rozwiązaniu symlinków; żaden nie może zawierać drugiego.
- Dla każdego ujęcia ustaw id, path, readySelector i measure. Bez selector powstaje
  pełny zrzut strony; selector daje zrzut sekcji. sourcePath, sourceSelector,
  sourceReadySelector i sourceMeasure umożliwiają mapowanie innego źródłowego DOM.
  Odpowiadające sobie elementy measure/sourceMeasure ustaw w tej samej kolejności.
- Różne stany ekranu opisuj osobnymi id. prepare(page, stage) służy do ustawienia
  filtrów, deterministycznych danych/zegara, sesji i scrolla. Ujęcia jednego przebiegu
  współdzielą kontekst przeglądarki: hook ma resetować stan, jeśli jest to potrzebne.
  Nie wykonuj resetów na prawdziwych kontach ani mutacji backendu poza zakresem zadania.
- readySelector ma potwierdzać rzeczywistą gotowość treści, nie tylko istnienie
  kontenera. Runner czeka następnie na document.fonts.ready i dekodowanie obrazów
  obecnych w DOM. Lazy loading, canvas, wideo, asynchroniczne dane i aplikacyjne
  animacje wymagają odpowiedniego przygotowania. Nie zastępuj go arbitralnym sleep.
- Wypełnij requiredFonts deklarowanymi webfontami @font-face, np. '16px "Brand Sans"'.
  Runner wymaga niepustego wyniku document.fonts.load i załadowanych FontFace;
  samo document.fonts.check mogłoby przejść dla fallbacku. Fonty systemowe nie
  mają takiej deklaracji i nie należą do tej listy. Pusta lista nie sprawdza
  obecności fontu. Odczytaj też fontFamily/fontSize/lineHeight w metrykach:
  załadowany webfont nie dowodzi użycia go w każdym elemencie i dla każdego glifu.
  Uwzględnij zasoby, których brak nie blokuje samego renderowania strony.
- Utrzymuj ten sam browser/OS, DPR, viewport, dane, locale, timezone i stan źródła/A/B.
  Konfiguracja wybiera reduced-motion, ukrywa karetę i wyłącza animacje na czas
  screenshotu. To jawny profil stabilnego zrzutu, a nie test działania animacji.
  Zrzuty mają skalę CSS; DPR pozostaje istotny dla samego renderowania.
- Dopasuj timeout i uruchamianie serwerów do odbiorcy. Przykład sam ich nie startuje.
  Nie podłączaj domyślnie konfiguracji funkcjonalnych E2E i ich setupu do tych prób.

## Zbieranie dowodów

Najpierw uruchom źródło i wersję docelową w odpowiednim stanie kodu. VISUAL_REVISION
opisuje faktycznie fotografowany kod (dla źródła może to być rewizja innego repo).
Dla working tree zapisz identyfikator oraz opis/diff zmian, nie sam SHA z pominięciem
niezatwierdzonej implementacji. Przykładowe polecenia w powłoce POSIX, z katalogu
odbiorcy; ścieżkę konfiguracji dopasuj do miejsca skopiowania plików:

```sh
VISUAL_STAGE=source VISUAL_REVISION=source-revision pnpm exec playwright test --config tests/visual/playwright.visual.config.ts
VISUAL_STAGE=A VISUAL_REVISION=stage-a-revision pnpm exec playwright test --config tests/visual/playwright.visual.config.ts
VISUAL_STAGE=B VISUAL_REVISION=stage-b-revision pnpm exec playwright test --config tests/visual/playwright.visual.config.ts
```

B uruchamiaj dopiero po porównaniu i zapisaniu wyniku A. Stan kodu docelowego musi
wtedy odpowiadać B; runner nie wykonuje checkoutu ani konwersji do Tailwinda.
Każde polecenie tworzy nowy katalog przebiegu. Istniejący katalog, także częściowy
po błędzie, blokuje zapis. Zmień ścieżkę na nowy przebieg lub po sprawdzeniu podejmij
jawną decyzję dotyczącą nieudanego wyniku. Nie usuwaj przyjętego A dla wygody.
Nie ma automatycznej aktualizacji baseline ani obsługi --update-snapshots.

A porównuje źródło–A. B generuje komplet źródło–A, źródło–B i A–B, korzystając
z zachowanych PNG; źródło i A nie są ponownie fotografowane przy B. Brak dowodu
lub niezgodność PNG z zapisanym SHA-256 przerywa przebieg przed utworzeniem nowego
katalogu wynikowego. Sama zgodność hasha nie potwierdza odbioru etapu A.

Jeśli źródło istnieje wyłącznie jako dostarczone zrzuty, nie trzeba go udawać
lokalną stroną. Agent przygotowuje w katalogu source pary id-WIDTHxHEIGHT.png/json
zgodne z nazwami konfiguracji, z hashem imageSha256 i jawnym pochodzeniem PNG,
trasą, stanem, viewportem, fontami i środowiskiem, o ile są znane. Nieznane dane
oznacza jako nieznane; nie dopisuje browsera lub geometrii, których nie zmierzono.
Nie skaluje obrazu ani nie ucina go tylko dla dopasowania wyniku. Niezgodne warunki
wymagają osobnego rozstrzygnięcia porównywalności przed interpretacją diffu.

## Wyniki i interpretacja

Dla każdego ujęcia i viewportu powstają PNG i JSON z rewizją, URL, SHA-256,
środowiskiem, scrollem, wymiarami i współrzędnymi dokumentu mierzonych elementów
oraz font-family/font-size/line-height. Przy ujęciu sekcji dopisz do oceny także jej pozycję
w całej stronie: samo przycięte PNG nie wykryje każdego przesunięcia sekcji.

comparison.json zawiera pary porównań, ścieżki i hashe obu obrazów, ich wymiary,
changedPixels, comparedPixels, changedRatio i plik diff PNG. Zawiera też obie
metadane i environmentDifferences dla różnych lub nieznanych parametrów
viewport/DPR/locale/timezone/OS/browser/opcji screenshotu. Tło równego obszaru
diffu jest białe; różnice są różowe. Różne wymiary są jawnie raportowane, a obszar
poza jednym z obrazów jest liczony jako różny. Liczba comparedPixels obejmuje
prostokąt o maksymalnej szerokości i wysokości obu obrazów.

Porównanie jest dokładne dla RGB, bez progu podobieństwa i bez perceptualnego
rozpoznawania antyaliasingu. Nie porównuje osobno kanału alfa; domyślne zrzuty
mają nieprzezroczyste tło. Nie jest nowym algorytmem perceptual diff. Efekty fontów,
subpikseli i środowiska mogą zwiększać wynik mimo podobnej kompozycji. Nie ukrywaj
ich globalnym progiem ani maską. Maski i tolerancje, jeśli zadanie ich wymaga,
stanowią osobną decyzję z zakresem i uzasadnieniem; przykład ich nie dodaje.

Runner zgłasza status manual-review-required. Sukces oznacza zebranie raportu,
również gdy obraz różni się znacząco. Agent musi obejrzeć pary i diffy, sprawdzić
metadane oraz geometrię i przygotować listę różnic, ich wpływu i źródeł zgody.
Zmiana środowiska zapisana w metadanych nie jest automatycznie odrzucana przez
runner; agent ustala, czy porównanie jest miarodajne.

W raporcie odbioru podaj osobno A, B i cały ekran: dowody, różnicę, przyczynę,
status (zgodność / wcześniej dopuszczone / wymaga decyzji / nieweryfikowane)
oraz zalecane działanie. Procent różnic nie jest samodzielnym kryterium akceptacji.
W B oceń uzgodnione zmiany skali i efekt ich kumulacji. Tolerancje ustal na
podstawie kryteriów danej migracji. Po sekcjach obejrzyj także cały ekran.

Po osobnym odbiorze B projekt może dodać test regresji zatwierdzonego wyglądu,
np. mechanizmem screenshot assertions Playwright. To inne zadanie niż porównanie
migracji i nie zastępuje źródła ani dowodu A. Funkcjonalne E2E nadal mają osobny wynik.

Przechowywanie źródła/opisów/liczb i lokalnych PNG A/B/diffów ustala przyjęta
[procedura](visual-ab.md#przechowywanie-dowodów). Przykładowe katalogi .visual-artifacts
oraz artefakty runnera dodaj do odpowiednich wykluczeń odbiorcy; sam wybór skilla
nie zmienia jego .gitignore.

## Pochodzenie i sprawdzenie

Przykład toolkitu łączy dokładne porównanie RGB/Canvas z konfigurowalnymi
trasami i selektorami, identyfikacją etapu i rewizji, ochroną dowodów przed
nadpisaniem, kontrolą hashy i pełną macierzą par. Parametry porównania
dobierz do migrowanej aplikacji.

Wynik próby i ograniczenia: [walidacja przykładu](visual-comparison-validation.md).

Oficjalne źródła sprawdzone dla używanego API, nie gwarancja każdej wersji:

- [Page.screenshot](https://playwright.dev/docs/api/class-page#page-screenshot)
- [Konfiguracja Playwright](https://playwright.dev/docs/test-configuration)
- [Porównania wizualne i zależność od środowiska](https://playwright.dev/docs/test-snapshots)
