---
name: code-quality
description: Konfiguracja ESLint i Prettiera, hooki staged plików, współdzielone stałe JS/TS i pomiar kosztów powtarzanej pracy.
---

# Jakość kodu

[Profil jakości Vue](assets/vue-quality/README.md) zawiera rzeczywiste pliki
konfiguracji i skrypty dostarczone z toolkitem. To zestaw do świadomego przyjęcia,
nie automatycznie instalowany preset. Zachowuje reguły bez ich przeprojektowywania.
Wersje, ścieżki i zakresy dostosuj jawnie do odbiorcy, z przeglądem różnic.

ESLint obejmuje JS/TS/Vue i formaty danych, Prettier CSS/SCSS/HTML/Markdown.
Własne bloki SCSS w SFC formatuje osobny skrypt. Nie kieruj całych Vue do Prettiera.
Kontrola typów nadal jest osobna; lint nie zastępuje vue-tsc.

Gdy projekt Vue potrzebuje takiego podziału kontroli, zaproponuj zestaw:
ESLint dla template/script i Prettier dla zawartości bloków style, także w hooku
staged plików. Dołączony skrypt formatuje wyłącznie SCSS; nie przedstawiaj go
jako gotowej obsługi każdego języka styli. Zachowaj istniejące rozwiązanie projektu,
jeśli spełnia jego potrzeby, a zmiany zakresu lub narzędzi uzgodnij.

- Check nie modyfikuje plików, autofix jest osobną komendą. W profilu wymagamy
  zera ostrzeżeń. Nie wyciszaj reguł hurtowo; rozwiąż przyczynę i przejrzyj diff.
- Hook Husky uruchamia lint-staged na konkretnych staged plikach wg rozszerzeń,
  nie pełny lint:fix, typy ani testy całego projektu. Zachowaj backup, ukrywanie
  niezastage’owanych fragmentów i przywrócenie po błędzie. Nie obchodź hooków.
- LF, EditorConfig i gitattributes muszą zachować integralność binariów.
  Nie zmieniaj globalnego Git dla reguły pojedynczego repo ani nie wykonuj
  hurtowego stagingu przy normalizacji. Upstream pozostaje bez autofix/formatowania.
- Nasza konwencja review: semantyczne nazwy, instancje store z sufiksem Store.
  Nie jest to dodatkowa reguła ESLint.
- Przy często wywoływanej funkcji sprawdź koszt ponownego tworzenia identycznego
  Intl formattera, RegExp lub schematu. Oceń koszt i cykl życia, nie samo new.
  Stałe opcje mogą uzasadniać instancję modułową; zmienna lokalizacja lub stan
  użytkownika wymagają właściwego zakresu. Nie współdziel stanu sesji/testów
  ani lastIndex RegExp g/y bez intencji. Nie dodawaj nieograniczonego cache.
  Mierz powtarzalne przebiegi; mikrobenchmark nie dowodzi poprawy całego CI.

## Pliki utility JS i TS

W nowych projektach domyślnie umieszczaj współdzielone funkcje w
`src/utils/<nazwa-funkcji>.<rozszerzenie>`. Używaj opisowych nazw zgodnych z
przeznaczeniem pliku, np. `formatDate.js` lub `formatDate.ts`. W istniejącym
projekcie zachowaj przyjęty układ i sposób nazywania plików.

[Stałe i słowniki JS/TS](references/constants.md) opisują niezależną od frameworka
konwencję constants/, UPPER_SNAKE_CASE, Object.freeze oraz opcjonalny helper
deepFreeze z zasobami JS i TS. Agent proponuje ten wariant według potrzeb projektu;
nie wymaga on przyjęcia profilu Vue ani instalacji nowych zależności.

[Konwencje stylu](references/style.md) opisują dokładnie reguły profilu.

Instrukcje użytkownika i projektu mają pierwszeństwo. Nie zmieniaj znaczenia
uzgodnionych wzorców podczas ich przenoszenia; alternatywy przedstaw przed zmianą.
