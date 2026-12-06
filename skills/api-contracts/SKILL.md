---
name: api-contracts
description: Projektowanie kontraktów HTTP, granic danych, błędów i mocków niezależnie od transportu.
---

# API i kontrakty

Oddziel potwierdzony kontrakt od roboczego modelu mocków. Zachowanie prototypu
nie zatwierdza endpointów backendu. Logika serwera i frontendowe ukrywanie akcji
nie są zamienne; klient nie implementuje autoryzacji serwera.

- Określ DTO oraz semantykę null/braku danych, dat, stref, walut i paginacji.
  Oddziel transportowe DTO od modelu UI, jeśli różnią się semantyką, nazwami lub
  reprezentacją dat i pieniędzy. Oba modele utrzymuj wtedy, gdy różnica tego wymaga.
- Odróżniaj brak sesji, brak uprawnień, walidację, błąd sieci, anulowanie i awarię
  serwera. Zachowaj komunikat przydatny UI bez ujawniania danych wrażliwych.
- Przekazuj sygnał anulowania przez warstwy. Uzgodnij retry i idempotencję;
  mutacji nie ponawiaj automatycznie bez znajomości kontraktu.
- Uwierzytelnianie wymaga decyzji o cookies/tokenach, CORS, CSRF i 401/403.
  Nie dodawaj globalnych przekierowań lub storage tokenów na podstawie przykładu.

Nasza konwencja do przyjęcia: wspólny klient transportu i operacje API poza
komponentami. Transport wybiera projekt. Nie zakładaj Axios ani Query.
Zasady cache i prezentacji błędów nie mogą powstać przypadkowo w interceptorze.

## Mockowanie na granicy HTTP

W trybie demo komponent korzysta z tych samych operacji API co przy prawdziwym
serwerze. Mock odpowiada na żądanie HTTP, a dane testowe pozostają w warstwie
mockowania. W izolowanym teście komponentu można podać dane bezpośrednio przez
propsy, jeśli test dotyczy renderowania lub interakcji.

Dla mocków stanowych określ skutki mutacji, zachowanie po odświeżeniu i sposób
resetu. Dobierz scenariusze według potrzeb funkcji: sukces, pusty wynik,
ładowanie oraz istotne błędy. Jeśli funkcja rozróżnia brak sesji od braku
uprawnień, sprawdź oba oddzielnie. Używaj fikcyjnych danych.

## Walidacja na granicy API

Waliduj każdą nową odpowiedź przed przekazaniem danych do cache lub UI.
Refetch dostarcza nową odpowiedź. Komponenty i odczyty z cache korzystają
z już zweryfikowanej wartości.

Proste wartości sprawdzaj w runtime przez `typeof` lub listę dozwolonych wartości. Do obiektów,
tablic, enumów i wariantów odpowiedzi użyj schematu stosowanego w projekcie,
np. Zod. Jeśli klient powstaje z OpenAPI, preferuj schemat z tego samego
kontraktu. Jeśli klient nie uruchamia schematu sam, wywołaj go jawnie na granicy
API. Dla `oneOf` i `discriminator` sprawdź również odrzucanie błędnych kombinacji.

[Przykład kompletnej operacji](references/response-validation.md) pokazuje
odczyt `unknown`, schemat i odrzucenie nieznanej wartości enuma.

Ustalenia użytkownika i projektu mają pierwszeństwo przed przykładami. Sprawdź
wersje w konfiguracji; sam odczyt skilla nie upoważnia do instalacji, zmiany
zabezpieczeń ani publikacji.
