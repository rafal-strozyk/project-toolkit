---
name: tanstack-query
description: Cache danych serwerowych TanStack Vue Query v5, reaktywne klucze, mutacje i testowanie.
---

# TanStack Vue Query v5

Nie zakładaj instalacji biblioteki. Moment jej przyjęcia jest decyzją projektu;
nie przenoś ograniczeń innego projektu na integrację z mockami lub backendem.
Query zarządza cache danych serwerowych, transport wykonuje operacje HTTP,
a Pinia może zarządzać stanem interfejsu. Nie dubluj cache.

Dobierz referencję:

- [Queries](references/queries.md): klucze, reaktywność, świeżość, anulowanie.
- [Mutacje](references/mutations.md): invalidacja, rollback i sesja.
- [Testy](references/testing.md): izolowany klient, retry i scenariusze.

Dobierz zakres instancji `QueryClient` przekazywanej do `VueQueryPlugin`:

- W SPA utwórz jednego klienta podczas inicjalizacji aplikacji. Widoki i komponenty
  współdzielą jego cache.
- W SSR po stronie serwera twórz osobnego klienta dla każdego żądania, aby żądania
  użytkowników nie współdzieliły cache.
- W testach twórz świeżego klienta dla każdego testu, aby odizolować zapisane dane.

Weryfikuj API dla adaptera Vue v5, nie przykładów React lub starszego major.
Domyślnie `queryFn` i `mutationFn` wywołują wspólne operacje API, stosując
[reguły walidacji odpowiedzi](../api-contracts/SKILL.md#walidacja-na-granicy-api).
Przekaż sygnał anulowania z `queryFn` do transportu,
np. `queryFn: ({ signal }) => fetchCatalog(signal)`. Gdy refetch odrzuci
wadliwą odpowiedź, query zgłasza błąd odświeżenia i zachowuje ostatni poprawny
wynik. [Próba Axios → Zod → Vue Query](../api-contracts/references/response-validation.md).

Ustalenia użytkownika i projektu mają pierwszeństwo przed przykładami. Sprawdź
wersje w konfiguracji; sam odczyt skilla nie upoważnia do instalacji, zmiany
zabezpieczeń ani publikacji.
