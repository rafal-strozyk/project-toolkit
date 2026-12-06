---
name: axios
description: Konfiguracja klienta Axios 1.x, interceptorów, anulowania i błędów; opcjonalne śledzenie call z Pinia.
---

# Axios

Domyślnie utwórz jedną współdzieloną instancję Axios dla aplikacji. Typowy układ
to eksport `apiClient` z modułu klienta i import tej instancji w operacjach API.
Query korzysta z tych samych operacji. Dodatkowe instancje twórz, gdy wymaga tego
inna granica API, np. osobne uwierzytelnianie lub inne interceptory.
Ustawienia baseURL, timeout, credentials i nagłówków wynikają z projektu.
Nasza konwencja: operacje poza komponentami zwracają response.data, a błędy
zachowują AxiosError.

- Typy odpowiedzi nie walidują runtime. Odróżnij 204 od niepoprawnego JSON;
  politykę parsowania ustaw i przetestuj świadomie.
- Stałe interceptory rejestruj raz podczas konfiguracji klienta. Kontroluj
  ich kolejność i propagację błędu. Jeżeli interceptor jest tymczasowy,
  np. test dodaje go do współdzielonej instancji, zachowaj identyfikator
  zwrócony przez `use()` i po użyciu usuń go przez `eject(id)`.

## Błędy HTTP, anulowanie i timeout

- Rozpoznawaj anulowanie przez `axios.isCancel()` i przekazuj `AbortSignal`
  przez warstwę API. Celowego anulowania nie pokazuj jako awarii.
- Zawężaj błędy przez `axios.isAxiosError<unknown>()`. Status i treść odpowiedzi
  odczytuj z `error.response`, jeśli jest dostępne. Przed użyciem sprawdź body
  błędu według kontraktu.
- W Axios anulowanie sygnałem zwykle zgłasza `ERR_CANCELED`. Adapter może
  zgłaszać `ETIMEDOUT` przy `clarifyTimeoutError: true`. Potwierdź rozróżnienie
  timeoutu i anulowania testem na adapterze używanym w projekcie.
- Domyślnie zachowaj akceptowanie HTTP `2xx`. Zmieniaj `validateStatus` dla
  konkretnej operacji, gdy wymaga tego kontrakt. Jeśli np. `404` oznacza brak
  opcjonalnego profilu i kierujesz ten status na ścieżkę sukcesu, obsłuż go
  jawnie jako `null`. Sprawdzanie treści odpowiedzi nadal jest osobnym krokiem.
- Retry i przekierowania po błędach sesji są osobnymi decyzjami aplikacji.
  Retry wymaga uwzględnienia idempotencji i koordynacji z warstwą cache.

## Konfiguracja startowa dla frontendu z API JSON

```ts
import axios from 'axios'

export const apiClient = axios.create({
  baseURL: '/api',
  timeout: 15_000,
  headers: { Accept: 'application/json' },
  responseType: 'json',
  transitional: {
    silentJSONParsing: false,
    clarifyTimeoutError: true,
  },
})
```

- Użyj `/api`, gdy frontend widzi API pod tym samym originem, również przez
  proxy. Dla osobnego adresu odczytaj baseURL z konfiguracji środowiska.
- 15 sekund to punkt wyjścia. Zmień `timeout` w konkretnej operacji, jeśli
  kontrakt przewiduje dłuższe oczekiwanie. Zachowaj `signal` wywołującego.
  `clarifyTimeoutError` ułatwia rozróżnienie timeoutu od anulowania.
- Odrzucaj niepoprawny JSON przy parsowaniu, a strukturę poprawnego JSON
  sprawdzaj według kontraktu. Dla udokumentowanej odpowiedzi `204` obsłuż brak
  body przed przekazaniem danych do schematu.
- Przy pobieraniu pliku w przeglądarce ustaw `responseType: 'blob'` w tej
  operacji. Jeśli klient ma domyślny `Accept: application/json`, a serwer
  negocjuje format, podaj typ pliku przewidziany w kontrakcie, np.
  `Accept: application/pdf`. Gdy dalszy kod potrzebuje bajtów, dobierz
  `arraybuffer` i sprawdź typ wyniku używanego adaptera.
- Włącz `withCredentials` dla żądań do innego originu, gdy wymaga tego kontrakt
  uwierzytelniania. Dobierz `Content-Type` do body konkretnego żądania lub
  pozostaw jego dobór Axiosowi.

[Konfiguracja żądań Axios](https://axios-http.com/docs/req_config).
Przy korzystaniu z fabryki liczników przekaż jej ustawienia wybrane dla aplikacji.

Opcjonalny [wzorzec call + Pinia](references/request-tracking.md) ma kompletny
przykład i opis granic. W pełnym repozytorium toolkitu
[wyniki D11](../../evaluations/request-tracking/README.md#stan-po-d11) pokazują
test wadliwego JSON-u, pustego `204` i timeoutu. Podstawowy Axios nie wymaga
Pinia ani Vue.
[Kontrakty](../api-contracts/SKILL.md) są wymaganym materiałem tej paczki.

Źródła: [instancja](https://axios-http.com/docs/instance),
[interceptory](https://axios-http.com/docs/interceptors),
[anulowanie](https://axios-http.com/docs/cancellation).

Ustalenia użytkownika i projektu mają pierwszeństwo przed przykładami. Sprawdź
wersje w konfiguracji; sam odczyt skilla nie upoważnia do instalacji, zmiany
zabezpieczeń ani publikacji.
