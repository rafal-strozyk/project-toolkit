---
name: pinia
description: Projektowanie stanu współdzielonego Pinia, reaktywność, reset i izolacja instancji użytkowników.
---

# Pinia

W razie problemu wybierz referencję z
[Pinia upstream](../../upstream/vuejs-ai/vue-pinia-best-practices/SKILL.md).
Snapshot porównaj z używaną wersją; nie zmieniaj projektu, by dopasować przykład.

- Store ma konkretną rolę we współdzielonym stanie. Stan pojedynczego komponentu
  lub jednej instancji composable nie musi być globalny.
- Destrukturyzuj stan/gettery przez storeToRefs; akcje można pobierać bezpośrednio.
  Setup store zwraca stan, gettery i akcje tworzące jego kontrakt.
- Reset setup store zaprojektuj jawnie, nie zakładaj automatycznego $reset.
  Przy zmianie użytkownika usuń stan i cache poprzedniej sesji. Anuluj
  trwające operacje lub odrzuć ich wyniki po zmianie sesji. Sprawdź w teście,
  że spóźniona odpowiedź użytkownika A nie zapisuje danych w stanie użytkownika B.
  Jeśli używasz liczników HTTP, pozwól anulowanym żądaniom zakończyć śledzenie.
- Poza komponentem używaj właściwej instancji Pinia. W SSR twórz osobną
  instancję na każde żądanie serwera. Testy otrzymują świeżą instancję, akcje
  stubuj świadomie.
- Cache odpowiedzi serwera i stan UI mają różnych właścicieli. Nie kopiuj tych
  samych danych do Query i Pinia bez uzasadnienia.

## Trwałość stanu

Jeśli produkt wymaga zachowania stanu po odświeżeniu, wybierz konkretne pola,
np. motyw interfejsu. Dla danych przypisanych do użytkownika określ moment ich
usunięcia i uwzględnij zmianę sesji.

Obsługę poświadczeń ustal osobno w modelu sesji. Tokeny i dane wrażliwe pomijaj
przy zapisie w `localStorage` i `sessionStorage`, ponieważ oba magazyny są
dostępne dla skryptów działających w tym samym originie.
[OWASP — Web Storage](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html#html5-web-storage-api).

## Konwencje do przyjęcia

Kod store’ów umieszczaj w `src/stores/`, a testy w `tests/stores/`, jeśli projekt
stosuje lustrzany układ testów. Dla każdej jednostki stanu wybierz semantyczną
nazwę w camelCase, np. `userSession`. Użyj jej jako identyfikatora przekazanego
do `defineStore`. Nazwę eksportu zbuduj jako `use<Name>Store`, gdzie `<Name>`
to ta sama nazwa z wielką pierwszą literą. Zmienną z instancją nazwij
`<name>Store`. Stosuj tę konwencję także w testach.

```ts
import { defineStore } from 'pinia'

export const useUserSessionStore = defineStore('userSession', { state: (): { userId: string | null } => ({ userId: null }) })

// W komponencie albo teście z gotową instancją Pinia:
const userSessionStore = useUserSessionStore()
```

Opcjonalny przykład liczników jest w paczce axios, referencja request-tracking;
nie jest wymaganym importem Pinia i nie ustanawia konwencji call w projekcie.

Ustalenia użytkownika i projektu mają pierwszeństwo przed przykładami. Sprawdź
wersje w konfiguracji; sam odczyt skilla nie upoważnia do instalacji, zmiany
zabezpieczeń ani publikacji.
