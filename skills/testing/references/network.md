# Kontrolowana sieć i MSW

Testuj istotne scenariusze: sukces, puste dane, walidacja, brak sesji/uprawnień,
awaria i anulowanie. W integracji klienta API mockuj transport; dla czystej logiki
stub konkretnej zależności może być prostszy. Nie czytaj fixture bezpośrednio
w komponencie, gdy test ma obejmować jego integrację z HTTP.

Setup będący podstawą tych zasad używał MSW 3.0.4 i opcji `onUnhandledFrame`.
Przy innej wersji sprawdź jej typy i dokumentację; nie przenoś konfiguracji między
wersjami major bez weryfikacji.

Dla MSW dobierz API do zainstalowanej wersji i istniejącego setupu. Uruchamiaj
przechwytywanie tylko w testach, które go potrzebują; sprzątaj handlery i serwer.
Zachowanie nieobsłużonych żądań ustala projekt. Przy testach API skonfiguruj
obsługę tak, by brak handlera dla testowanej usługi kończył test błędem.
Jeśli dopuszczasz ruch poza tą usługą, ogranicz wyjątek do potrzebnych adresów.
Po scenariuszu przywróć handlery, a reset danych i zegara wykonaj zgodnie
z [zasadami fixtures](strategy.md).

Używaj fikcyjnych, deterministycznych danych. Przy wyścigach kontroluj kolejność
odpowiedzi i sprawdź, czy stare dane nie nadpisują obecnego wyboru użytkownika.
Jeśli projekt używa TanStack Query, dobierz osobno skill `tanstack-query` i jego
referencję testowania. Nie dodawaj Query do projektu dla samego testu.

Źródło do sprawdzenia wersji: https://mswjs.io/docs/.
