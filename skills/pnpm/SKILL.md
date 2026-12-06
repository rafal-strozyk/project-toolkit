---
name: pnpm
description: Instalacja i aktualizacje pnpm z lockfile, polityką zaufania, wieku publikacji i skryptów zależności.
---

# pnpm

Referencje narzędzia: [pnpm upstream](../../upstream/antfu/pnpm/SKILL.md).
Sprawdź wersję packageManager, engines i plik wersji Node. Snapshot nie ustala
wersji dla projektu. Wybór pnpm i blokada innych menedżerów są naszym profilem
przyjmowanym przez projekt; nie nadpisują jego istniejących ustaleń.

- Używaj install/add/add -D/remove/exec. Lockfile generuje pnpm, nie edytuj go
  ręcznie i nie dodawaj lockfile innych menedżerów. W CI weryfikuj frozen-lockfile.
- Korzystaj z dostępnego narzędzia przed dodaniem kolejnego. Nie instaluj
  biblioteki wyłącznie dlatego, że istnieje opisujący ją skill.
- W pnpm 12 ustawienia projektu zapisuj w `pnpm-workspace.yaml` w camelCase,
  np. `engineStrict: true`. Sam plik workspace może obsługiwać pojedynczy pakiet.
  Z `.npmrc` pnpm 12 czyta ustawienia rejestru, uwierzytelniania, TLS, proxy
  i `local-address`. Dodaj `.npmrc`, gdy projekt wymaga np. osobnego rejestru
  dla pakietów danej organizacji, proxy lub firmowego certyfikatu. Dane
  uwierzytelniające pobieraj ze środowiska lub z konfiguracji użytkownika.
  [Zakres konfiguracji pnpm 12](https://pnpm.io/settings).
- Przy wyborze pnpm domyślnie zaproponuj `"preinstall": "npx only-allow pnpm"`.
  Uzupełnia on `packageManager` i `engines`. Skrypt działa wtedy, gdy menedżer
  uruchamia lifecycle. Zamierzone użycie `npx` w tym skrypcie jest częścią
  blokady, a zależności projektu instalujemy przez pnpm.
- Gdy projekt chce blokować użycie innych menedżerów, proponuj połączenie
  tego hooka z `devEngines.packageManager`: `name: "pnpm"`, wersja zgodna
  z przypięciem projektu i `onFail: "error"`.
  Przypnij także `packageManager` do tej samej wersji pnpm. Corepack w trybie
  ścisłym używa tego pola i odrzuca próbę uruchomienia Yarn dla projektu pnpm.
  Bezpośrednie uruchomienie binarki Yarn pomija tę kontrolę Corepacka.
  W próbie bez hooka npm 11.20.0 odrzucił instalację dzięki `devEngines`,
  a bezpośredni Yarn 4.18.1 pozwolił ją wykonać nawet z `packageManager`
  wskazującym pnpm. Hook daje dodatkową kontrolę
  tam, gdzie menedżer wykonuje `preinstall`. Sprawdź oba mechanizmy na wersjach,
  które projekt chce obsługiwać lub blokować.
  [Autorzy only-allow oznaczyli je jako przestarzałe](https://github.com/pnpm/only-allow#readme)
  i zalecają `devEngines.packageManager`. Decyzję o usunięciu hooka oprzyj na
  wyniku prób dla menedżerów objętych polityką projektu.
- Zachowaj przyjęty `only-allow`. Własny skrypt wykrywający menedżer lub
  zastąpienie blokady samym `devEngines.packageManager` potraktuj jako osobną
  zmianę polityki. Przed zmianą sprawdź zachowanie menedżerów, które projekt
  chce obsłużyć lub zablokować.
- Bez konkretnego polecenia nie osłabiaj zabezpieczeń: wieku publikacji,
  strict, integralności/TLS, lockfile ani zaufania do skryptów. Dotyczy to CLI,
  env, ustawień lokalnych i globalnych. Ogólne polecenie instalacji nie jest
  zgodą na wyjątek.
- Jeśli próba instalacji automatycznie dopisze wyjątek, sprawdź diff i usuń
  wyłącznie nowy, niezatwierdzony wpis dodany przez tę próbę. Zachowaj
  wcześniejsze ustawienia. Zrób to przed kolejną próbą instalacji.
- Przy blokadzie wybierz zgodną wersję spełniającą politykę lub zgłoś przeszkodę.
  Nie omijaj jej innym menedżerem, tarballem lub ręczną zmianą lockfile.
- Po aktualizacji sprawdź frozen-lockfile, peer dependencies i kontrole projektu.

Nasz profil do przyjęcia: minimum 7 dni (minimumReleaseAge: 10080),
minimumReleaseAgeStrict: true, minimumReleaseAgeIgnoreMissingTime: false,
trustLockfile: false, engineStrict: true i strictDepBuilds: true.
Nie przenoś allowBuilds lub historycznych zgód innego projektu. Przed zastosowaniem
sprawdź semantykę ustawień dla używanej wersji. Stan i wyniki historycznych
eksperymentów menedżerów pozostają w projekcie źródłowym.

Instrukcje użytkownika i projektu mają pierwszeństwo. Nie zmieniaj znaczenia
uzgodnionych wzorców podczas ich przenoszenia; alternatywy przedstaw przed zmianą.
