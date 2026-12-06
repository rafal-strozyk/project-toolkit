# Przegląd i aktualizacja upstream

1. Odczytaj manifest źródeł i używany zakres. Aktualizacja jest osobnym zadaniem,
   nie obowiązkiem przy każdym zadaniu produktowym.
2. Pobierz wybraną rewizję do katalogu tymczasowego, sprawdź pochodzenie,
   licencję i prawo do redystrybucji. Nie wykonuj automatycznie skryptów źródła.
3. Porównaj wyłącznie importowane skille i referencje; przejrzyj API, komendy,
   nowe instrukcje i zgodność z wersjami odbiorcy.
4. Zachowaj kompletny wybrany katalog i wymagane informacje autora/licencji.
   Źródła pozostają bez zmian, lokalne wyjątki zapisz osobno. Jeśli poprawka
   importu jest konieczna, zachowaj plik i powód w localChanges.
5. Po przeglądzie diffu zaktualizuj rewizję i integralność. Nie przeliczaj
   hashy tylko dlatego, że walidator wykazał różnicę.
6. Uruchom walidację kompendium, formatowanie własnych plików oraz sprawdzenia
   właściwe dla zmienionych przykładów. Linki zewnętrzne i zgodność API wymagają
   osobnego sprawdzenia w zakresie aktualizacji.

Manifest opisuje źródła i pliki, nie uruchamia synchronizacji. W project-toolkit
pełne snapshoty są w upstream/, manifest w upstream/manifest.json, a komenda
kontroli to node scripts/validate-skills.mjs. U odbiorcy sprawdź faktyczny układ
oraz komendy zamiast zakładać te ścieżki. Wymagane i opcjonalne zależności
odczytuj z katalogu; opcjonalny import nie może stać się obowiązkowy przez przypadek.

Jeśli projekt trzyma lokalne skille w `.skills/`, przykładową ścieżką dla
snapshotów jest `.skills/upstream/`. Zachowaj istniejący układ odbiorcy
i po skopiowaniu sprawdź względne odnośniki między materiałami.
