# Testowanie Vue Query

- Utwórz nowy `QueryClient` w każdym teście. Przy montowaniu komponentu
  przekaż go przez `VueQueryPlugin`. Jeśli sprawdzasz sam composable bez
  montowania, możesz przekazać klienta jawnie do `useQuery` wewnątrz
  `effectScope`, jeśli używana wersja obsługuje drugi argument. Po teście
  zatrzymaj scope i wyczyść cache. Tak działa
  [próba walidacji refetchu](../../api-contracts/references/response-validation.md).
- Testom, które nie dotyczą ponawiania, ustaw retry na false. Uważaj na nadpisanie
  tej wartości w konkretnym query; domyślne ustawienie klienta nie zawsze wystarczy.
- Mockuj granicę API/HTTP i czekaj na oczekiwany stan przez mechanizmy testowe,
  nie przez sleep. Po testach odmontuj komponenty i wyczyść zasoby klienta.
- Testuj zmianę reaktywnego id/filtra, brak parametru, pusty wynik i błąd.
  Dla mutacji sprawdź docelowy stan po odświeżeniu oraz rollback, jeśli występuje.
- Jeśli wyścigi odpowiedzi są ryzykiem, steruj opóźnieniem odpowiedzi i potwierdź,
  że widok pokazuje dane obecnego klucza.
- Ścieżki speców wynikają z konwencji projektu. Gdy jej brakuje, zaproponuj
  [lustrzany układ tests/ względem src/](../../testing/references/conventions.md).
  Infrastruktura testowa pozostaje poza produkcyjnym bundlem.

Źródło: https://tanstack.com/query/latest/docs/framework/vue/guides/testing.
