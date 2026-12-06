# Walidacja odpowiedzi na granicy API

[Próba katalogu](../assets/vue-query-cache/) pokazuje, jak przeprowadzić
odpowiedź HTTP od wspólnej instancji Axios przez Zod do cache Vue Query.
Każdy refetch wywołuje tę samą operację i ponownie waliduje dane.

1. [Klient Axios](../assets/vue-query-cache/src/client.ts) pobiera i parsuje
   JSON. `baseURL: '/api'` zakłada, że aplikacja widzi API pod tym samym originem.
2. [Operacja katalogu](../assets/vue-query-cache/src/catalog.ts) przyjmuje
   `AbortSignal`, odczytuje body jako `unknown` i zwraca wynik
   `catalogSchema.parse(data)`. Schemat dopuszcza pustą listę i statusy
   `available` oraz `sold_out`.
3. [Vue Query](../assets/vue-query-cache/src/catalog-query.ts) przekazuje
   sygnał anulowania do operacji i zapisuje wynik dopiero po jej powodzeniu.
   Odrzucona obietnica z `ZodError` trafia do stanu błędu query.
   [Dokumentacja funkcji query](https://tanstack.com/query/latest/docs/framework/vue/guides/query-functions).

Jeśli generujesz klienta z OpenAPI, uruchom schemat z tego samego kontraktu
przed zwróceniem danych z operacji. Miejsce wywołania parsera z własnym
mutatorem pokazuje [próba Orval](../../orval/references/axios-zod.md).

## Próba refetchu

[Test](../assets/vue-query-cache/tests/catalog-query.spec.ts) używa świeżego
`QueryClient` i podstawia adapter Axios. Pierwsze pobranie zwraca poprawny
rekord. Refetch dostaje HTTP 200 z poprawnym składniowo JSON-em, którego
`status` to niedozwolone `maybe`. Test potwierdza `isRefetchError`,
`ZodError` i zachowanie poprzedniego rekordu zarówno w wyniku query,
jak i w cache. Test nie wymaga serwera ani przeglądarki.

Skopiuj [katalog próby](../assets/vue-query-cache/) poza repozytorium toolkitu.
Próbę wykonano na Node 26.13.1, pnpm 12.18.0, Vue Query 5.108.4, Axios 1.21.0
i Zod 3.25.76. Przy tej konfiguracji pnpm wymaga zatwierdzenia skryptu
`postinstall` dla `vue-demi@0.14.10`. Podczas weryfikacji zgodę zastosowano
wyłącznie w kopii tymczasowej. W swojej kopii dodaj wpis dla tej wersji
w `allowBuilds` po zatwierdzeniu skryptu zgodnie z polityką projektu.

```sh
pnpm install --frozen-lockfile
pnpm typecheck
pnpm test
```
