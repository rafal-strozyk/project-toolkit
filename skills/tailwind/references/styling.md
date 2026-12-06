# Tailwind v4 — decyzje i źródła

Przeczytaj podczas integracji albo gdy styl działa w dev, a znika po buildzie.

| Problem                            | Sprawdź                                                                          |
| ---------------------------------- | -------------------------------------------------------------------------------- |
| Brak CSS po integracji             | Plugin Vite i czy arkusz z importami Tailwinda jest ładowany przez aplikację     |
| Brak dynamicznego wariantu         | Pełne statyczne nazwy klas w mapie wariantów                                     |
| Klasy z biblioteki nie powstają    | Wykrywanie źródeł i jawne `@source`, zgodnie z wersją                            |
| Klasy pochodzą ze starej aplikacji | Bazę wyszukiwania, wykluczenia i granicę `src/`                                  |
| Nadmiar dowolnych wartości         | Istniejące tokeny i powtarzalny wzorzec w komponentach                           |
| Konflikty wariantów                | Kolejność CSS i kontrakt klas; kolejność tekstu w `class` nie rozstrzyga kaskady |

Przykład kompletnej mapy wariantów, nie konfiguracja projektu:

```ts
const toneClasses = {
  success: 'bg-green-600 text-white',
  danger: 'bg-red-600 text-white',
} as const
```

Po poprawieniu wykrywania klas uruchom produkcyjny build. Sprawdź, czy
oczekiwany selektor znalazł się w wygenerowanym CSS, np. `.p-6` dla klasy
`p-6`. Jeśli selektor istnieje, a styl wciąż się nie pojawia, sprawdź
w przeglądarce, który arkusz załadowano i która deklaracja wygrywa kaskadę.

Oficjalne materiały zweryfikowane podczas tworzenia skilla (2026-11-13).
Czytaj aktualny wariant odpowiadający zainstalowanej wersji:

- Integracja: https://tailwindcss.com/docs/installation/using-vite
- Wykrywanie klas: https://tailwindcss.com/docs/detecting-classes-in-source-files
- Theme: https://tailwindcss.com/docs/theme
- Migracja v3/v4: https://tailwindcss.com/docs/upgrade-guide

To lokalne opracowanie zasad, nie kopia dokumentacji ani oficjalny skill Tailwinda.
