# Wydawanie project-toolkit

## Przed tagiem

1. Wybierz wersję i pełny SHA kandydata z historii `main`. Wersję wybiera
   maintainer według SemVer. Po `v1.0.0` podbij `PATCH` dla zgodnej wstecz
   poprawki, `MINOR` dla zgodnej wstecz funkcji lub `MAJOR` dla zmiany
   łamiącej kompatybilność. Do wydania trafi cały stan wybranego commita.
2. Pracuj w czystym checkoutcie tego SHA. Porównaj skille, referencje,
   szablony i przykłady z aktualnymi konwencjami i deklarowanymi wersjami.
   Sprawdź, czy dokumentacja, kod próbek i testy opisują ten sam kontrakt.
   Uzgodnione różnice wersji lub wariantów opisz przy danym przykładzie.
   Przejrzyj też katalog skilli, ich zależności oraz pochodzenie i licencje
   snapshotów z [manifestu upstream](upstream/manifest.json).
3. Zainstaluj zależności z lockfile, używając Node i pnpm w wersjach
   określonych przez [konfigurację CI](.github/actions/setup-toolkit/action.yml)
   i [manifest pakietu](package.json). Uruchom kontrole z jobów
   `Quality`, `Integrity` i `Examples`.

   ```sh
   pnpm install --frozen-lockfile
   pnpm format:check
   pnpm lint:markdown
   pnpm lint:code
   pnpm check:types
   pnpm validate:skills
   pnpm test:validator
   pnpm test:import
   pnpm check:examples
   ```

4. Sprawdź aktualność **każdej ewaluacji** z `evaluations/` względem skilli
   i zasobów. Oprócz prób z `check:examples` uruchom osobne scenariusze
   wymagane przez instrukcje, w tym [próbę wizualną](skills/migration/references/visual-comparison-validation.md#powtarzalna-próba-lokalna).
   Uruchom też samodzielne projekty w `skills/**/assets/` według ich
   instrukcji. Przykłady to [Vue Query](skills/api-contracts/assets/vue-query-cache/)
   i [Orval](skills/orval/assets/axios-zod/). Używaj ich przypiętych wersji
   i lockfile’ów, gdy są dostępne.
5. Zbuduj ZIP i manifest sum z tego commita. Skorzystaj z
   [Release preview](.github/workflows/release-preview.yml), jeśli wybrana
   rewizja jest dostępna na GitHubie, albo z lokalnego generatora.
   Dla podglądu sprawdź SHA przebiegu, bo wybrana gałąź może się przesunąć.

   ```sh
   candidate=$(git rev-parse HEAD)
   preview=$(mktemp -d)
   python3 scripts/build-release.py "$candidate" "$preview/assets"
   unzip -q "$preview/assets/project-toolkit.zip" -d "$preview/toolkit"
   node "$preview/toolkit/scripts/validate-skills.mjs"
   node scripts/verify-import.mjs --verify-source "$preview/toolkit" \
     --release-manifest "$preview/assets/project-toolkit-files.json"
   ```

   Sprawdź zawartość ZIP-a i zgodność SHA manifestu z kandydatem.
   Odtwórz adopcję z rozpakowanej paczki według [przewodnika adopcji](ADOPTION-GUIDE.md#pobierz-toolkit-i-wybierz-pliki-do-importu),
   w tym weryfikację plików po imporcie w tymczasowym projekcie.

6. Zapisz SHA, wyniki i ewentualne linki do przebiegów. Przygotuj podsumowanie
   zmian od poprzedniego wydania. Usuń rozbieżności i domknij pominięte
   lub nieudane kontrole przed zatwierdzeniem tagu. Po poprawkach sprawdź
   nowy commit kandydata.

## Tag i publikacja

Przed utworzeniem tagu przedstaw do zatwierdzenia wersję, pełny SHA,
wyniki kontroli i zakres publikacji. Po akceptacji maintainer tworzy
i wypycha do repozytorium uzgodniony tag `vMAJOR.MINOR.PATCH`. W przykładzie
podstaw zatwierdzony SHA i właściwą wersję.

```sh
candidate='WSTAW_ZATWIERDZONY_PELNY_SHA'
git tag -a v1.0.0 "$candidate" -m "Release v1.0.0"
git push origin refs/tags/v1.0.0
```

[Workflow Release](.github/workflows/release.yml) uruchamia kontrole dla
commita tagu, buduje i waliduje paczkę, następnie publikuje sprawdzone
artefakty w GitHub Release. Przebieg wymaga, aby commit należał do historii
`main`. Ręczny podgląd paczki można wykonać przed utworzeniem tagu.

## Po publikacji

- Sprawdź, czy wszystkie joby workflow przeszły i czy tag wskazuje
  zatwierdzony SHA. Sprawdź wygenerowany opis wydania.
- W GitHub Release potwierdź obecność `project-toolkit-<tag>.zip` oraz
  `project-toolkit-files.json`. Porównaj SHA-256 obu pobranych plików
  z polem `digest` odpowiednich załączników. Następnie porównaj SHA commita
  w manifeście z tagiem i sprawdź pliki z paczki względem manifestu.
- Zapisz linki do wydania i przebiegu oraz wynik weryfikacji. Jeśli przebieg
  się nie powiódł, ustal etap błędu i sprawdź stan tagu oraz GitHub Release
  przed ponowieniem. Jeśli wydanie jest już opublikowane i wymaga poprawki,
  przygotuj nowy commit i kolejną wersję.
