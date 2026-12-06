# Próba liczników Axios–Pinia

Kod wspólny jest w [kliencie](../../skills/axios/assets/request-tracking/client.ts)
i [store](../../skills/axios/assets/request-tracking/requests.ts).
[Testy](project/tests/tracking.spec.ts) wykonano na Node 26.13.1, Axios 1.21.0,
Pinia 4.1.0, Vue 3.5.45 i Vitest 5.1.0; komplet wersji w
[package.json](project/package.json). Wynik: 13/13 oraz tsc --noEmit kod 0.

## Uruchomienie

Z korzenia toolkitu, na Node 26.13.1 i pnpm 12.18.0, uruchom:

```sh
pnpm check:examples request-tracking
```

Komenda kopiuje projekt próbny i aktualne zasoby Axios–Pinia do katalogu
tymczasowego, instaluje zależności z [lockfile](project/pnpm-lock.yaml) zgodnie
z polityką pnpm toolkitu, uruchamia typowanie i testy, a potem usuwa kopię.
Kod i testy korzystają z tych samych instancji zależności. Czysta próba
przeszła `tsc --noEmit` oraz 16 testów Vitest.

Adaptery błędów są kontrolowane;
nie testowano rzeczywistego HTTP, upływu timeout, SSR, retry i Query. Testy
anulowania obejmują sygnał przerwany przed wysłaniem żądania oraz przerwanie
w trakcie pracy adaptera, po zwiększeniu licznika. To bezpośrednia próba
autora biblioteki, bez niezależnego drugiego agenta.

## Korekta mechanizmu

Wspólny klient zwraca standardową instancję Axios, a liczniki obsługują
interceptory. Testy sprawdzają get/post/request i pełną odpowiedź Axios.
Dodatkowy request interceptor rzucający zwykły Error działa przed rozpoczęciem
śledzenia; dodatkowy response interceptor — po jego zakończeniu. Nie twierdzimy,
że przykład sprząta po dowolnym zwykłym Error z adaptera/transformacji bez config.
Poprzedni wynik 11 testów dotyczył wrappera; obecny wynik 13 dotyczy interceptorów.

## Stan po D11

W izolowanej kopii na Node 26.13.1 przeszło **15/15** testów Vitest
oraz `tsc --noEmit`.
Zestaw obejmuje `isPending(call)` przy równoległych żądaniach, pominięcie
licznika dla `call: 42` oraz ustawienia parsowania przekazane do fabryki klienta.
D11 sprawdza `ERR_BAD_RESPONSE` dla wadliwego JSON, poprawny pusty `204`
i zakończenie śledzenia w obu przypadkach. Testy używają atrap adaptera.
Rzeczywisty timeout i jego rozróżnienie od anulowania są poza zakresem próby.
