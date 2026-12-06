# Orval z klientem Axios i schematami Zod

W [próbie](../assets/axios-zod/) dwa generatory czytają ten sam
[kontrakt OpenAPI](../assets/axios-zod/openapi.yaml). Konfiguracja tworzy
klienta `axios-functions` z własnym mutatorem oraz osobny moduł walidatorów
z wymuszoną składnią Zod 3. Orval steruje generacją na podstawie
[konfiguracji](../assets/axios-zod/orval.config.ts).
[Dokumentacja własnego klienta Axios](https://orval.dev/docs/guides/custom-axios/),
[dokumentacja generatora Zod](https://orval.dev/docs/guides/zod/).

## Ścieżka odpowiedzi

1. Wygenerowane `getCatalog(options)` przekazuje konfigurację żądania do
   [mutatora](../assets/axios-zod/src/transport.ts). Mutator używa wspólnej
   instancji Axios i zwraca body. Opcje pozostają dostępne np. dla sygnału
   anulowania.
2. [Operacja aplikacyjna](../assets/axios-zod/src/catalog.ts) odbiera body jako
   `unknown` i wykonuje `GetCatalogResponse.parse(payload)`. Wywołujący
   otrzymuje wynik parsera albo odrzuconą obietnicę z `ZodError`. Błędy
   transportu nadal przechodzą przez kanał błędów Axios.
3. [Testy](../assets/axios-zod/tests/catalog.test.ts) podstawiają adapter Axios.
   Sprawdzają obie zgodne odpowiedzi, nieznany enum i pola z niewłaściwego
   wariantu. Adapter potwierdza metodę i ścieżkę oraz zwraca JSON bez połączenia
   z serwerem.

Orval 8.40.0 ze składnią Zod 3 wygenerował dla przykładowego `oneOf` wywołanie
`zod.union`. W tej próbie warianty mają rozłączne wartości `kind`, więc jeden
payload może przejść co najwyżej jeden wariant. Jeżeli kontrakt ma nakładające
się warianty, zwykła unia przyjmuje również payload pasujący do więcej niż
jednego. Wtedy sprawdź generator i wersję Zod pod kątem dokładnie jednego
dopasowania albo zapewnij dodatkową walidację i test na wielokrotne dopasowanie.

## Powtórzenie próby

Skopiuj [katalog próby](../assets/axios-zod/) do katalogu roboczego poza
toolkitem. Próbę zweryfikowano na Node 26.13.1, pnpm 12.18.0, Orval 8.40.0,
Axios 1.21.0 i Zod 3.25.76.

Pod ścisłą polityką pnpm instalacja wymagała zgody na `postinstall` dla
`esbuild@0.28.2`. Zgodę przyznano tylko w tymczasowej kopii użytej do
weryfikacji. W swojej kopii dodaj wpis dla tej wersji w `allowBuilds` dopiero
po zatwierdzeniu skryptu zgodnie z polityką projektu.

```sh
pnpm install --frozen-lockfile
pnpm check
```

W czystej kopii przeszło generowanie, ścisłe typowanie kodu źródłowego i testów
oraz cztery testy Vitest. Orval uruchamia konfigurację w kroku generowania.
Kontrola typów kodu próby pomija konfigurację generatora, ponieważ deklaracje
zależności Orval 8.40.0 odwołują się do brakujących typów Faker i Picomatch.
