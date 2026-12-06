# Manifest ręcznego importu toolkitu

Manifest w wersji 1 zapisuje ręczny import z jednej rewizji toolkitu.
Zacznij od [przykładu JSON](toolkit-import.example.json). Odbiorca zapisuje
własny manifest, np. jako `toolkit-import.json` w korzeniu repozytorium.
Zastąp przykładowe zera w `source.commit` pełnym SHA importowanego commita
lub commita wskazanego przez manifest sum wybranego wydania.

| Pole                         | Znaczenie                                                                                                 |
| ---------------------------- | --------------------------------------------------------------------------------------------------------- |
| `schemaVersion`              | Liczba `1`. Zmiana niezgodna wstecznie wymaga nowej wersji formatu.                                       |
| `source.repository`          | Adres repozytorium pochodzenia bez danych uwierzytelniających.                                            |
| `source.commit`              | Pełny 40-znakowy SHA commita źródłowego.                                                                  |
| `selection.skills`           | Niepusta lista unikalnych nazw skilli wybranych bezpośrednio przez odbiorcę.                              |
| `selection.optionalUpstream` | Lista unikalnych nazw świadomie wybranych opcjonalnych importów. Pusta lista oznacza brak takiego wyboru. |
| `materials`                  | Lista mapowań opisanych poniżej.                                                                          |

Weryfikator odczytuje pliki z przypiętego commita lokalnego checkoutu Git albo
z rozpakowanego wydania sprawdzonego względem zaufanego manifestu sum.
Z katalogu tego źródła wylicza przechodnie `requiredSkills`, a następnie
sumę `requiredUpstream` i importów ze wszystkich `variants` dla tego zestawu.
Opcjonalne importy można wybrać tylko wtedy, gdy co najmniej jeden skill z tego
zestawu deklaruje je w `optionalUpstream`. Ścieżki snapshotów i wymagane pliki
licencyjne pochodzą z `upstream/manifest.json` tej samej rewizji. Tagi i roboczy
stan źródła mogą pomagać w nawigacji, a porównanie opiera się na zapisanym SHA.

## Mapowanie materiału

Każdy wpis ma `source` względem korzenia toolkitu, `destination` względem korzenia
odbiorcy i `mode`. W obu ścieżkach używaj separatora `/` i wskazuj plik lub katalog
wewnątrz odpowiedniego repozytorium. Ścieżki absolutne, segmenty `.` i `..`,
segment `.git`, linki symboliczne oraz zachodzące na siebie ścieżki docelowe są poza zakresem
formatu v1. Mapowanie może wskazywać plik albo cały katalog. Typ źródła wynika
z przypiętego commita. W trybie `adaptation` mapowanie obejmuje pojedynczy plik.

- **`copy`** zachowuje treść plików. Dla każdego wybranego skilla i wymaganego
  snapshotu użyj pełnego katalogu z referencjami i licencją snapshotu. Zawartość
  kopii ma odpowiadać plikom śledzonym w przypiętym commicie. Brak pliku, zmiana
  treści lub dodatkowy plik wewnątrz kopii powoduje błąd. Reguły projektu trzymaj
  obok kopii. Dopasuj układ docelowy tak, by wymagane względne odnośniki działały.
- **`adaptation`** wskazuje lokalny plik oparty na konkretnym pliku źródłowym.
  Dodaj niepuste `reason` i `checks` z co najmniej jedną kontrolą odbiorcy.
  Weryfikator sprawdza istnienie obu plików i przedstawia różnicę do przeglądu.
  Komendy z `checks` opisują sposób weryfikacji. Uruchamia je odbiorca według
  uprawnień projektu. Gdy narzędzie na to pozwala, rozszerzenie zapisz poza
  katalogiem kopii i zaimportuj konfigurację źródłową. Wypełnione szablony
  i dostosowane przykłady należą do odbiorcy.

Źródłem oczekiwanego stanu są pliki pod zapisanym SHA albo pliki wydania
zweryfikowane względem oficjalnego manifestu sum. Lokalna suma odbiorcy bez porównania ze źródłem nie
potwierdza wierności kopii. Do weryfikacji skopiowanych katalogów potrzebne są
ich rzeczywiste pliki, w tym ukryte. Odnośniki do opcjonalnych materiałów
biblioteki mogą pozostać niedostępne po imporcie węższego zestawu.

## Uruchomienie weryfikatora

Z korzenia repozytorium odbiorcy uruchom polecenie z Node i Git. Lokalny
checkout toolkitu musi zawierać commit z manifestu i skrypt weryfikatora.

```sh
node /ścieżka/do/toolkitu/scripts/verify-import.mjs ./toolkit-import.json /ścieżka/do/toolkitu
```

Oczekiwane pliki są odczytywane z obiektów Git, a kopie porównywane bajtowo.
Weryfikator sprawdza względne odnośniki inline, których cele są w kopiowanych
materiałach. W kodzie adaptacji sprawdza istnienie pliku i wypisuje diff
oraz zadeklarowane kontrole. Kod `0` oznacza zgodność kopii. Wpisy `REVIEW`
nadal wymagają oceny i uruchomienia wskazanych kontroli projektu. Kod `1`
sygnalizuje błąd importu lub manifestu. Polecenie korzysta z lokalnych plików
i zapisuje jedynie tymczasowe dane potrzebne do diffu.

W repozytorium toolkitu `pnpm test:import` uruchamia próby na osobnych
tymczasowych repozytoriach odbiorcy, z użyciem dostępnego commita `HEAD`,
oraz próby trybu wydania bez metadanych Git.

### Rozpakowane wydanie

Manifest `project-toolkit-files.json` pobierz z zaufanego oficjalnego wydania
i zachowaj poza rozpakowanym katalogiem toolkitu. Przed użyciem sprawdź jego
SHA-256 względem sumy załącznika zgodnie z [przewodnikiem adopcji](../ADOPTION-GUIDE.md#rozpakowane-wydanie).
Zgodność ze spisem wygenerowanym z otrzymanej paczki daje jedynie porównanie
z jej lokalną zawartością.
Używaj zaufanej kopii skryptu weryfikatora i jego modułów. Uruchomienie skryptu
z niesprawdzonej paczki nie potwierdza wiarygodności tej samej paczki.

Przed czytaniem skilli i kopiowaniem sprawdź cały rozpakowany katalog:

```sh
node /zaufany-toolkit/scripts/verify-import.mjs --verify-source /toolkit-unpacked --release-manifest /release/project-toolkit-files.json
```

Kontrola obejmuje sumy SHA-256 wszystkich plików, braki i dodatkowe pliki,
w tym ukryte. Odrzuca linki symboliczne, niebezpieczne ścieżki i kolizje
ścieżek w manifeście. Nie ocenia treści instrukcji ani aktualności API.
Nie dodawaj własnych plików do sprawdzanego folderu.

Po imporcie sprawdź również kopie w projekcie odbiorcy:

```sh
node /zaufany-toolkit/scripts/verify-import.mjs ./toolkit-import.json /toolkit-unpacked --release-manifest /release/project-toolkit-files.json
```

Ta komenda najpierw powtarza kontrolę całego źródła, następnie wymaga zgodności
commita wydania z `source.commit` i sprawdza kopie według tych samych reguł
co tryb Git. Metadane katalogu i snapshotów są czytane dopiero po sprawdzeniu
wszystkich plików źródła. Tryb wydania wymaga Node; Git jest potrzebny tylko
wtedy, gdy manifest odbiorcy zawiera adaptacje, dla których wyświetlany jest diff.
Kody wyjścia i znaczenie `REVIEW` są takie same jak w trybie Git.

Weryfikacja sumy całego oryginalnego ZIP-a przed rozpakowaniem to osobna
kontrola względem zaufanej sumy załącznika z oficjalnego wydania.

## Jak czytać przykład

`axios` wymaga `api-contracts`, dlatego oba katalogi muszą znaleźć się w kopii.
`pnpm` wymaga snapshotu `upstream/antfu/pnpm` wraz z `LICENSE.md`. Odbiorca
zachowuje pełny `code-quality` i używa osobnego `eslint.config.js` do adaptacji
profilu. Plik w korzeniu może wyglądać tak:

```js
import vueQuality from './skills/code-quality/assets/vue-quality/eslint.config.js'

export default vueQuality.append({ ignores: ['generated/**'] })
```

Manifest opisuje planowaną kopię i adaptację. Gotowość narzędzi i komendy
odbiorcy sprawdzaj w jego projekcie.
