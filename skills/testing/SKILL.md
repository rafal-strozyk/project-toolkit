---
name: testing
description: Dobór poziomu testu i implementacja testów zachowania; warianty Vitest, Vue, MSW i Playwright.
---

# Testowanie

Dobierz poziom testu do ryzyka, bez narzucania frameworka:
[strategia i fixtures](references/strategy.md).

Materiały zależne od zadania i już wybranych narzędzi:

- [Vitest](references/vitest.md): środowisko, izolacja, asynchroniczność i zbieranie speców.
- [Vue](references/vue.md): kontrakt komponentu, granice asercji i stan Pinia.
- [Sieć/MSW](references/network.md): kontrola transportu, danych i zegara.
- [Playwright](references/e2e.md): przeglądarka, izolacja i integracja z MSW.
- [Nasza konwencja organizacji](references/conventions.md): tylko po przyjęciu przez projekt.

Nie zakładaj, że którykolwiek runner jest zainstalowany. Komendy, wersje, globy,
setup i przydział speców odczytaj z projektu. Nie zmieniaj jego konfiguracji,
żeby dopasować ją do przykładowych ścieżek w materiałach.

## Pierwszeństwo ustaleń

Instrukcje użytkownika, ustalenia i rzeczywista konfiguracja projektu mają
pierwszeństwo przed przykładami upstream. Przyjęte konwencje biblioteki stosuj
wyłącznie w wybranym zakresie. Konflikt nazwij i rozwiąż w kontekście zadania;
nie zmieniaj projektu ani importowanych materiałów tylko dla zgodności ze snapshotem.
