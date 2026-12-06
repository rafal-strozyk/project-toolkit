---
name: delivery
description: Przygotowanie publikacji sprawdzonego artefaktu, smoke, cache, routingu SPA i rollbacku.
---

# Wdrożenia

Zacznij od ustalonego hostingu, środowiska i autoryzowanego zakresu publikacji.
Wymagany materiał: [CI](../ci/SKILL.md) dla pochodzenia buildu i bramek jakości.
Sam odczyt instrukcji nie jest zgodą na wdrożenie.

- Przygotuj reviewowalny build, konfigurację i wyniki kontroli. Publikuj sprawdzony
  artefakt, bez ponownego buildu o innym env. Zanotuj SHA, run, artefakt i URL wdrożenia.
- Kontroluj równoległe publikacje i możliwość wdrożenia starszego commita po nowszym.
  Polityka kolejki, anulowania i sprawdzania aktualnej gałęzi wynika z projektu.
- Sekrety należą do infrastruktury, VITE_ do publicznego klienta. Publikuj tylko
  wymagany katalog wyniku; wyłącz źródła pomocnicze i dokumentację z aplikacji.
- Dla SPA sprawdź deep link i reload. Ekran 404 routera nie dowodzi statusu HTTP 404.
  Brakujące pliki i API nie powinny przypadkiem otrzymywać dokumentu aplikacji.
- Cache dopasuj do HTML i zasobów z hashem; sprawdź faktyczne nagłówki oraz
  możliwość otrzymania nowej wersji. Nie zakładaj zasad z innego hostingu.
- Smoke sprawdza konkretny URL wdrożenia, a jeśli potrzebne również publiczny URL.
  Ustal scenariusz, dane, reset i wpływ mutacji. Rozdziel raporty obu adresów.
- Zaplanuj powrót do poprzedniego artefaktu, zgodność konfiguracji i ewentualne
  zmiany backendu. Dobierz monitoring i analitykę do produktu, nie przykładu.

[Wariant Pages/demo/MSW](references/pages-demo.md) opisuje szczególne wymagania
tego zestawu; nie narzuca go projektowi. Konkretne adresy, zgody instalacji,
numery przebiegów i raporty incydentów pozostają w repozytorium źródłowym.

Instrukcje użytkownika i projektu mają pierwszeństwo. Ten skill nie autoryzuje
publikacji, instalacji zależności ani zmiany zabezpieczeń.
