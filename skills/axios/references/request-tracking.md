# Opcjonalne liczniki call z Pinia

Wzorzec służy do globalnych loaderów według nazwy operacji. Przyjmij go jawnie,
jeśli UI potrzebuje tego sygnału. Nie jest wymaganiem Axios ani Pinia.
[Wariant z WeakMap](../assets/request-tracking/client.ts) zwraca standardową instancję Axios;
[store](../assets/request-tracking/requests.ts) udostępnia mapę `pendingCounts` i metodę `isPending(call)`. UI korzysta z
`isPending(call)`, a store używa liczby aktywnych żądań do obsługi równoległości.
Rozszerzenie AxiosRequestConfig o call jest w module klienta, bez zmiany metod Axios.

## Domyślnie: aktywna Pinia w aplikacji SPA

Utwórz i udostępnij jednego `apiClient` dla SPA. Gdy aplikacja ma jedną
instancję Pinia, zainstaluj ją przed pierwszym żądaniem. Poniższy fragment
pokazuje wyłącznie wybór store’a na początku i końcu śledzenia:

```ts
const startTracking = (call: string) => useRequestsStore().start(call)
const finishTracking = (call: string) => useRequestsStore().finish(call)
```

Interceptory wywołują te funkcje przy rozpoczęciu i zakończeniu śledzonego
żądania. Oba wywołania powinny trafić do tej samej aktywnej Pinia.

## Wariant: jawnie przekazana Pinia

Gdy klient ma być przypisany do konkretnej Pinia, np. w teście z kilkoma
instancjami lub przy kilku aplikacjach na stronie, przekaż ją do
`createTrackedClient`. Utwórz klienta raz podczas inicjalizacji aplikacji
i używaj tej samej instancji w operacjach API. Dostępna implementacja fabryki
używa opcjonalnego WeakMap opisanego poniżej. Początek i koniec śledzenia
trafiają do tego samego store’a, nawet gdy aktywna Pinia się zmieni.

```ts
const apiClient = createTrackedClient(pinia, {
  baseURL: '/api',
  timeout: 15_000,
})
const requestsStore = useRequestsStore(pinia)
const response = await apiClient.get('/items', {
  call: 'fetchItems',
  signal,
})
await apiClient.post('/items', { name: 'Example' }, { call: 'saveItem' })
// W computed lub renderze: requestsStore.isPending('fetchItems')
// Operacja API może zwrócić response.data; interceptor zachowuje AxiosResponse.
```

call pozostaje lokalną właściwością config. Axios nie serializuje jej samodzielnie
do nagłówków, body lub query. Śledź wyłącznie niepusty tekst. Gdy `call`
jest pominięty, pusty albo ma inny typ, wykonaj żądanie bez śledzenia.
Dwa równoległe requesty tej samej operacji podnoszą licznik do 2; po zakończeniu
jednego pending nadal jest true. Po zakończeniu ostatniego żądania usuń wpis
z `pendingCounts`. Mapa zawiera tylko operacje z aktywnymi żądaniami;
brak wpisu daje `isPending(call) === false`.

## Domyślne śledzenie przez config.call

Przy starcie odczytaj `config.call` i zwiększ licznik. Na ścieżkach sukcesu
i błędu Axios z konfiguracją użyj tego samego pola do zakończenia śledzenia:

```ts
function finishRequest(config: InternalAxiosRequestConfig | undefined) {
  const call = config?.call
  if (typeof call === 'string' && call !== '') {
    finishTracking(call)
  }
}
```

Zachowaj nazwę operacji podczas trwania żądania. Kopia konfiguracji z tym samym
`call` wystarczy do zakończenia liczenia. Ten wariant zakłada jedno zakończenie
na rozpoczęte żądanie. Dobór aktywnej lub jawnej Pinia jest osobną decyzją.

## Opcjonalne śledzenie przez WeakMap

Rozważ ten wariant, jeśli potrzebujesz ochrony przed wielokrotnym zakończeniem
tego samego śledzenia i test potwierdza, że używany adapter zachowuje tożsamość
obiektu `config`. Kopia konfiguracji nie trafi w zapis w mapie.

Fabryka rejestruje śledzenie raz, przy tworzeniu instancji. Request interceptor
zapamiętuje nazwę operacji dla config i zwiększa licznik. Response interceptor
kończy śledzenie przy sukcesie lub AxiosError z config, po czym przekazuje
odpowiedź lub odrzucenie dalej bez zmiany kontraktu Axios.
WeakMap wiąże rozpoczęty request z call, a usunięcie wpisu przed finish chroni
przed ponownym zakończeniem tego samego śledzenia. Nie zastępuje store’a liczbą
równoległych requestów — przechowuje wyłącznie powiązanie request → nazwa.

## Kolejność interceptorów

Request interceptory wykonują się w odwrotnej kolejności rejestracji, response
w kolejności rejestracji. Dodatkowe request interceptory zarejestrowane po fabryce
wykonają się przed startem licznika; jeśli rzucą zwykły Error, licznik nie ruszy.
Dodatkowy response interceptor wykona się po zakończeniu śledzenia i jego błąd
nie pozostawi aktywnego licznika. Kolejność potwierdzono dla użytej wersji
oraz w [dokumentacji Axios](https://axios-http.com/docs/interceptors).
Sprawdź tę kolejność na wersji i konfiguracji Axios używanej w projekcie.
Po dodaniu interceptora, własnego adaptera lub retry przetestuj, czy po błędzie
znika wpis zakończonej operacji i czy równoległe żądania nadal są liczone.
Nie usuwaj interceptorów śledzenia przez clear w czasie aktywnych requestów.

## Granice przykładu

Nie każdy błąd dowolnego adaptera lub transformacji jest AxiosError z config.
Przykład obsługuje standardowe błędy Axios i kolejność interceptorów opisaną
powyżej. Własny adapter/transformacja rzucające zwykły Error już po starcie
licznika nie zapewniają korelacji do requestu: taki wariant wymaga osobnego
projektu obsługi błędów i testu, a nie deklaracji pełnej niezawodności.
W wariancie WeakMap zachowuj tożsamość config przekazywaną do adaptera
i response/error.

Przykład nie implementuje retry. Przy jego dodaniu określ liczenie prób lub
całej operacji i kolejność interceptorów; nie zakładaj obecnej semantyki bez testu.
Twórz klienta i Pinia w zakresie aplikacji; SSR i reset sesji wymagają właściwego
zakresu i kolejności anulowania. Nie kasuj liczników trwających requestów.

Query pending opisuje stan query/cache/mutation, licznik call aktywność transportu.
Dobierz sygnał loadera do wymagań UI, również dla retry i odświeżania w tle.
Kod nie narzuca timeout, autoryzacji ani parsowania JSON. Zakres testów jest
opisany w [raporcie z próby](../../../evaluations/request-tracking/README.md)
dostępnym w pełnym repozytorium toolkitu.
