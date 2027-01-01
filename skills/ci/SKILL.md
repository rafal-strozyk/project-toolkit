---
name: ci
description: Projektowanie pipeline’ów testów i buildu, zależności jobów, artefaktów i raportów; wariant GitHub Actions.
---

# CI

Najpierw odczytaj komendy, wersje narzędzi, lockfile oraz istniejący workflow.
Nasz przyjmowany profil: quality i build mogą działać równolegle, E2E używa
artefaktu buildu, a publikacja czeka na wszystkie wymagane bramki. Build
przeznaczony do publikacji nie powinien być budowany ponownie po testach.

- Graf zależności i przekazywanie plików to osobne rzeczy. Job zależny od build
  musi również jawnie pobrać jego artefakt do uzgodnionej ścieżki.
- Cache zależności przyspiesza przygotowanie; nie zastępuje instalacji z lockfile.
  Artefakt buildu identyfikuje konkretny wynik do testów i publikacji.
- Oddziel wyniki testów od artefaktu aplikacji. Zachowaj raporty po awarii,
  ale nie zamieniaj błędu testów na sukces pipeline’u tylko dla raportowania.
- Uprawnienia i sekrety dobieraj do roli joba. PR nie powinien uzyskiwać
  uprawnień publikacji przez samo ukończenie joba. Nie kopiuj całego env do bundla.
- Określ timeout, retencję, brak artefaktu oraz anulowanie nieaktualnych przebiegów.
  Rerun i powtórna publikacja wymagają sprawdzenia pochodzenia wyniku.

Przy projektowaniu podsumowania joba, interpretacji wyników lub zachowaniu
diagnostyki po błędzie przeczytaj [raportowanie testów](references/test-reporting.md).

Dobierz referencję: [GitHub Actions i przykład](references/github-actions.md),
[oczekiwanie i artefakty między workflowami](references/cross-workflow.md).
Publikację i kontrolę wdrożenia opisuje osobny skill delivery, jeśli został wybrany.

Instrukcje użytkownika i projektu mają pierwszeństwo. Ten skill nie autoryzuje
publikacji, instalacji zależności ani zmiany zabezpieczeń.
