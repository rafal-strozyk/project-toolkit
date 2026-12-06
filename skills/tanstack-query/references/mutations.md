# Mutacje i cykl życia danych

- Przed mutacją ustal, które zasoby się zmieniają i które klucze wymagają odświeżenia.
  Preferuj celowaną invalidację zamiast czyszczenia całego cache.
- Jeśli UI ma czekać na aktualne dane, uwzględnij zakończenie invalidacji w lifecycle
  mutacji. Sprawdź semantykę callbacków w używanej wersji.
- `setQueryData` służy do spójnej aktualizacji znanego kształtu danych. Nie wkładaj
  odpowiedzi szczegółu do klucza paginowanej listy.
- Optymistyczna aktualizacja wymaga kontroli trwających odczytów, poprzedniej wartości,
  rollbacku i uzgodnienia wyniku z serwerem. Przy równoległych mutacjach rollback nie
  może bezmyślnie usunąć późniejszej zmiany. Używaj tego wzorca, gdy UX go uzasadnia.
- Zdefiniuj zachowanie po podwójnym kliknięciu, błędzie walidacji i utracie sieci.
  Retry operacji zapisujących wymaga wiedzy o idempotencji.
- QueryClient nie jest miejscem przechowywania tokenów. Po zmianie użytkownika
  usuń dane poprzedniej sesji i anuluj nieaktualne operacje w uzgodnionej kolejności.
- Warstwa API rozpoznaje błąd według kontraktu, a Query przekazuje go jako błąd
  mutacji. Komponent lub composable formularza przypisuje błędy do swoich pól.
  Przykładowo błąd `email` trafia pod pole e-mail. Błędy dotyczące nieznanych pól
  pokaż jako komunikat ogólny. Zobacz [kontrakt API](../../api-contracts/SKILL.md)
  oraz opcjonalnie [skill formularzy](../../forms/SKILL.md).

Oficjalne źródła:

- https://tanstack.com/query/latest/docs/framework/vue/guides/mutations
- https://tanstack.com/query/latest/docs/framework/vue/guides/query-invalidation
- https://tanstack.com/query/latest/docs/framework/vue/guides/optimistic-updates
