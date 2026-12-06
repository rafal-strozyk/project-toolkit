---
name: feature-context
description: Dokumentowanie funkcjonalności, reguł produktu, kontraktów i otwartych decyzji oraz utrzymywanie punktu wznowienia.
---

# Wiedza o funkcjonalnościach

Zapisuj potwierdzony cel, użytkowników, scenariusze, reguły i ograniczenia.
Odróżniaj wymagania od propozycji, kod prototypu od decyzji docelowych i kontrakt
mocków od API backendu. Brak opisu produktu nie upoważnia do jego wymyślania.

Nasza konwencja do przyjęcia: osobny lokalny skill dla funkcjonalności
o uzgodnionym zakresie, z frontmatter name/description i wpisem w indeksie projektu. Szczegóły w references/;
nie twórz pustych katalogów dla hipotetycznych funkcji. Przykładowe nazwy indeksu
lub katalogów nie ustanawiają układu w odbiorcy.

Zapisz miejsca implementacji, kontrakty API i testy, gdy już istnieją. Nie kopiuj
całej implementacji do dokumentacji. Aktualizuj opis razem ze zmianą, zastępując
sprzeczne instrukcje. Dla decyzji zachowuj zakres, źródło i krótkie uzasadnienie.
[Wzór notatki](references/feature-note.md) pomaga zebrać te informacje bez
narzucania procesu produktowego.

Przy migracji najpierw odnajdź źródło i opisz jego rzeczywiste zachowanie.
Samo polecenie migracji nie zatwierdza zmian produktu. Stan prac i punkt
wznowienia utrzymuj osobno od reguł funkcji, z odnośnikami zamiast duplikowania.
Przed zakończeniem sesji zapisz postęp, wyniki kontroli, przeszkody i następny krok.

Instrukcje użytkownika i projektu mają pierwszeństwo. Nie wyciągaj zgody na
zmianę produktu, technologii lub publikację z samego odczytu materiałów.
