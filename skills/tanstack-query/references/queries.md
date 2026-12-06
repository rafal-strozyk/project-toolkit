# Query — tożsamość i reaktywność

Materiał dla Vue Query v5; weryfikuj API z zainstalowaną wersją.

- Klucz identyfikuje wynik: uwzględniaj id, filtry, sortowanie i stronę. Parametry
  normalizuj, aby ten sam zasób nie otrzymywał przypadkiem kilku tożsamości.
- Zachowaj reaktywne wejścia w kluczu i `enabled`. Samo pobranie `id.value` przed
  zbudowaniem query może zamrozić parametr. Gettery lub refy dobieraj zgodnie z API.
- Funkcja query powinna zwracać dane albo rzucać błąd. Nie zamieniaj awarii na pustą
  listę, bo UI nie odróżni błędu od poprawnego pustego wyniku.
- Przekazuj `signal` z kontekstu query do transportu. Zapytania zależne uruchamiaj
  dopiero przy komplecie wymaganych parametrów.
- `staleTime` określa świeżość, `gcTime` czas przechowywania nieużywanego cache.
  Dobierz je do danych; nie ustawiaj globalnie nieskończonej świeżości dla wygody.
- Rozróżniaj pierwszy brak danych, background refetch i błąd odświeżenia danych,
  które użytkownik już ogląda. Nie zasłaniaj całego ekranu przy każdym refetchu.
- Paginacja i infinite query wymagają ustalonego kontraktu strony/kursora. Filtry
  należą do klucza; query nieskończonego i zwykłej listy nie mogą współdzielić
  tego samego klucza, bo mają inny kształt danych.
- Transformacje dla konkretnego widoku mogą korzystać z `select`; nie modyfikuj
  w miejscu współdzielonych obiektów cache.

Źródła, sprawdzane 2026-11-13:

- https://tanstack.com/query/latest/docs/framework/vue/reactivity
- https://tanstack.com/query/latest/docs/framework/vue/guides/query-keys
- https://tanstack.com/query/latest/docs/framework/vue/guides/important-defaults
- https://tanstack.com/query/latest/docs/framework/vue/guides/query-cancellation
