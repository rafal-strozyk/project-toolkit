# Walidacja wariantu porównań wizualnych — 18 listopada 2026

Sprawdzono [przykład Playwright](visual-comparison.md) na izolowanych lokalnych
stronach z istniejącymi zależnościami.
Użyto Node 26.13.1, TypeScript 6.0.3, Playwright 1.65.0 i dostępnego Chromium.

## Powtarzalna próba lokalna

Z korzenia toolkitu uruchom [skrypt próby](../../../evaluations/visual-comparison/check.mjs)
na Node zgodnym z repozytorium po instalacji z lockfile i przygotowaniu
Chromium dla przypiętej wersji Playwright. Przekaż ścieżkę do lokalnego fontu
WOFF2 zawierającego litery łacińskie.

```sh
node evaluations/visual-comparison/check.mjs /ścieżka/do/fontu.woff2
```

Skrypt serwuje lokalny HTML i font na losowym porcie interfejsu `127.0.0.1`.
Uruchamia kopie bieżących plików przykładu w katalogu tymczasowym i sprząta je
po zakończeniu. Przy powodzeniu wypisuje podsumowanie, a przy błędzie kończy
się kodem różnym od zera. Font jest potrzebny podczas próby i pozostaje
w miejscu wskazanym przez użytkownika.

Próba na Node 26.13.1 i Playwright 1.65.0 z lokalnym KaTeX Main WOFF2
potwierdziła cztery zgodne porównania źródło–A i dwanaście porównań w B.
Sprawdza także odmowę nadpisania A, odrzucenie uszkodzonego PNG źródła przed
zapisem B, zachowanie dowodu przy kolizji z katalogiem runnera, raportowanie
zmiany locale oraz odrzucenie strony bez deklaracji wymaganego webfontu.

## Próba działania

Główna próba obejmuje dwa viewporty i dwa ujęcia (strona i sekcja), źródło,
identyczne A i B ze zmienionymi odstępami. Każdy etap używa osobnego katalogu.

- Źródło: cztery pary PNG/JSON i pusty raport porównań.
- A: cztery porównania źródło–A; wszystkie mają zero zmienionych pikseli.
- B: dwanaście porównań (trzy pary × dwa viewporty × dwa ujęcia). Źródło–A
  nadal ma zero różnic; źródło–B i A–B wykrywają zmianę. Obie metadane,
  geometria/fontFamily i status manual-review-required są dostępne w wyniku.
- Ponowny zapis A odrzucono; hashe istniejących dowodów nie zmieniły się.
- Zmodyfikowany PNG źródła przy niezmienionym hashu w JSON został odrzucony
  przed utworzeniem kolejnego katalogu B.
- Zmiana locale w źródłowej metadanej jest widoczna w environmentDifferences;
  nie powoduje ukrycia różnic pikseli ani automatycznej decyzji o odbiorze.
- Zadeklarowany @font-face z lokalnym zasobem przechodzi kontrolę requiredFonts.
  Nieistniejąca deklaracja wymaganego webfontu przerywa capture.

Próby uruchomiono w katalogu tymczasowym z kopiami pięciu assets, dopasowaną
comparison.config.ts i symlinkiem istniejących node_modules. Polecenia wykonano
bezpośrednio Node wskazanej wersji, zgodnie z sekwencją w referencji. Lokalne
uruchomienie Chromium i serwera 127.0.0.1 wymagało eskalacji sandboxu; nie
wykonywano połączeń do wdrożenia ani zmian zewnętrznych usług.

## Niezależna próba

Drugi agent otrzymał przykład i zadanie wykonania małej migracji w izolowanym
katalogu. Sam przygotował source/A/B, dostosował selektory i uruchomił porównania
przy 320×600 i 900×600. Obejrzał również diff sekcji mobile.

A było identyczne ze źródłem. W B zmieniono padding 23→24 oraz font-size/line-height
27/32→30/36. Wykryto 16 281 zmienionych pikseli na mobile i 14 860 na desktopie.
Geometria wyjaśniała zmianę wysokości sekcji mobile 209→219 i nagłówka 64→72.
Rozmiar przyciętego PNG sekcji także uległ zmianie i został jawnie zaraportowany.
Źródło i A zachowały identyczne hashe po B; ponowny B oraz alias źródła przez
symlink zostały odrzucone. Brakujące źródło/A blokowało B.

Ta próba wykryła, że document.fonts.check potrafił przyjąć brakującą nazwę fontu.
Zastąpiono go kontrolą niepustego wyniku document.fonts.load i statusu FontFace,
z zakresem ograniczonym do deklarowanego @font-face. Niezależne ponowienie
potwierdziło odmowę dla brakującej deklaracji oraz sukces dla rzeczywistego
lokalnie serwowanego fontu. Załadowanie deklaracji nie dowodzi użycia jej przez
każdy glif; ograniczenie jest opisane, a metryki obejmują fontFamily.

Próba z innym viewportem, locale i browserem w metadanych ujawniła też brak
sygnału nieporównywalnych warunków. Dodano obie metadane i environmentDifferences
do raportu; ponowienie wskazało dokładnie te trzy pola, bez zmiany wyniku RGB.

Finalny pakiet pięciu plików przeszedł ponowny przebieg B (12 porównań).
Dodatkowo wskazano katalog A równy katalogowi runnera i umieszczono w nim plik
dowodu. Konfiguracja odmówiła uruchomienia przed czyszczeniem outputDir przez
Playwright; plik dowodu pozostał bez zmian. Kontrola obejmuje więc także katalog,
który sam runner może usuwać, a nie wyłącznie zapis PNG przez test.

## Kontrole kodu i granice

Pięć assets przechodzi tsc --noEmit w trybie strict oraz ESLint Antfu z regułami
profilu jakości Vue dostępnymi w toolkicie, w tym kontrolami obietnic.
Nie było ostrzeżeń. Sprawdzono też
walidator biblioteki, wejście skilla i formatowanie zmienionych dokumentów.

Próba obejmowała przykład runnera i raportowanie. Nie weryfikowano pełnego SPA/MSW, prawdziwych sesji, wielu przeglądarek/systemów,
każdego zachowania animacji ani wszystkich wariantów lazy loading. Nie
przeniesiono fontu testowego do biblioteki. Skrypty nie wykonują migracji,
nie dobierają samodzielnie tolerancji i nie orzekają o zgodności pikselowej UI.
Porównanie alfa i perceptual diff nie zostały dodane; zachowano dokładne RGB.

Osobne porównanie geometrii między etapami wymaga interpretacji metadanych;
przykład nie zawiera automatycznej tabeli delt ani nowego narzędzia do overlay.
Lokalne PNG i pełne logi prób pozostają artefaktami tymczasowymi, zgodnie z
przyjętą metodą przechowywania dowodów. Ten opis zachowuje zakres i wyniki.
