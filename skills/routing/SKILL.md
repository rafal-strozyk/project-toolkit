---
name: routing
description: Konfiguracja Vue Router, kontrakt parametrów URL, nawigacja, 404 i granica guardów.
---

# Routing Vue

Wybierz temat z [Vue Router upstream](../../upstream/vuejs-ai/vue-router-best-practices/SKILL.md).
Sprawdź zainstalowaną wersję; snapshot nie zatwierdza eksperymentalnych loaderów.
Przed integracją ustal ekrany, istniejące linki, wymagania SEO i wybór SPA/SSR
lub prerenderingu. Nie przenoś odłożenia SEO i listy tras innego projektu.

Nasza konwencja po wyborze Vue Router: src/router/index.ts odpowiada za fabrykę,
tworzenie i konfigurację routera, a src/router/routes.ts eksportuje typowane
RouteRecordRaw[] z definicjami tras. index.ts importuje routes z osobnego pliku.
Nie twórz tych plików na zapas, gdy projekt nie potrzebuje routingu.
Stosuj createWebHistory z bazą aplikacji, createMemoryHistory
w odpowiednich testach. Integracja RouterView i oczekiwanie router.isReady
przed montowaniem są częścią przyjętego wariantu inicjalizacji.

Widoki tras możesz ładować na żądanie przez `component: () => import(...)`.
Dla adresów bez dopasowania dodaj trasę catch-all `/:pathMatch(.*)*`,
która renderuje `NotFoundView` pod bieżącym adresem.

- Ustal query filtrów, paginacji i sortowania, jeśli mają być udostępniane linkiem.
  Waliduj i normalizuj parametry, nie traktuj query jako zaufanego typu TS.
- Reaguj na zmianę parametrów istniejącej instancji widoku, nie tylko mount.
- Zaplanuj 404, deep link, reload, powrót po logowaniu i scroll. Guard kontroluje
  UX, nie autoryzację backendu. Nie przyjmuj dowolnego redirect URL.
- W SPA history hosting musi zwracać aplikację dla tras UI, zachowując poprawną
  obsługę API i zasobów. Ekran 404 klienta nie oznacza serwerowego HTTP 404.
  Wariant hostingu dobierz osobno, np. skill delivery jeśli jest potrzebny.
- Sprawdzaj logikę tras i przeglądarkowe deep linki, Wstecz/Dalej oraz reload.
  Katalogi speców wynikają z przyjętej konwencji testów. Nie dodawaj pustych
  ekranów lub przekierowań udających wdrożenie nieistniejącej funkcji.

Instrukcje użytkownika i projektu mają pierwszeństwo przed materiałami upstream.
Obecność skilla nie oznacza instalacji biblioteki ani zgody na zmianę zakresu UI.
