---
name: tailwind
description: Integracja Tailwind v4, standardowa skala utilities, świadome tokeny theme i uzasadnione wyjątki.
---

# Tailwind v4

Sprawdź wersję i sposób integracji. Nie przepuszczaj dyrektyw Tailwinda przez Sass;
scoped SCSS i arkusz integracyjny mają osobne zadania. Włączenie Preflight wymaga
oceny wpływu, nie jest automatyczną decyzją przy migracji. Nasza konwencja
stylowania, przyjmowana przez projekt, jest następująca.

## Docelowy sposób stylowania

Kolejność wyboru rozwiązań, ustalona z użytkownikiem:

1. Najpierw standardowa skala utilities: text-_, p-_, gap-_, rounded-_, rozmiary,
   layout, breakpointy oraz warianty hover/focus/disabled. Wybieraj porównywalny
   wynik; nie przeliczaj każdej deklaracji źródła na identyczną wartość w pikselach.
2. Własny theme dla świadomych decyzji projektowych, np. palety marki i fontu.
   W Tailwind 4 używaj `@theme` w arkuszu integracyjnym. Sam fakt powtarzania
   wymiaru nie uzasadnia tokenu: font-size 27px nie powinno tworzyć text-brand-27;
   najpierw sprawdź np. text-3xl i jego domyślną wysokość linii.
3. Wartości arbitralne (`text-[27px]`, `p-[23px]`) i scoped SCSS są wyjątkami
   wymagającymi konkretnego powodu, gdy standardowe utilities nie dają właściwego
   efektu. Dotyczy to np. złożonych dekoracji, animacji i nietypowych selektorów.
   Nie odtwarzaj całego źródłowego CSS za pomocą wartości w nawiasach ani tokenów.

Nie twórz klas typu `.hero-title` z `@apply` tylko po to, aby ukryć utilities.
Powtarzalny element interfejsu wydziel w komponent lub istniejący system wariantów,
gdy ma własną odpowiedzialność. Zwykłe utilities w template są docelowym użyciem
Tailwinda, a nie niepożądanym „inline CSS”.

Wymagania konkretnego zadania mają pierwszeństwo: gdy obowiązuje odtworzenie
pixel perfect, nie zastępuj wartości najbliższą skalą bez dopuszczenia różnic.
Procedura A/B jest osobnym, przyjmowanym wariantem migracji, nie wymaganiem
każdego projektu Tailwind. W przyjętym A/B nie pomijaj odtworzenia A.

Przed integracją ustal zakres przenoszonych styli i wymagane przeglądarki.
Vite ma dedykowany plugin `@tailwindcss/vite`; nie dodawaj konfiguracji PostCSS
wyłącznie dlatego, że występowała w aplikacji Next.

- Używaj pełnych nazw klas, np. mapy `success: 'bg-green-600'`, zamiast
  `bg-${color}-600`. Generator musi znaleźć całe tokeny w źródłach.
- Źródła klas ogranicz do nowej aplikacji. Sprawdź, czy ignorowany katalog
  ze źródłem migracji albo dokumentacja nie generują niezamierzonych utilities.
- Przy migracji sprawdź, czy nazwy istniejących klas nie kolidują z utilities
  Tailwinda, np. gdy istniejący nagłówek ma klasę `overline`.
- Tokeny kolorów, odstępów i typografii utrzymuj wspólnie z systemem UI.
  W v4 konfiguracja theme korzysta z CSS `@theme`; nie mieszaj bez potrzeby
  tutoriali v3 i v4.
- Warianty komponentów powinny mieć mały jawny kontrakt. Nie dodawaj jednocześnie
  `clsx`, `tailwind-merge` i CVA, zanim nie powstanie potrzeba ich użycia.
- Responsywność projektuj od najmniejszego obsługiwanego widoku. Uwzględnij
  focus-visible, disabled, reduced-motion i dark mode tylko według ustalonych wymagań.
- Przed globalnym resetem sprawdź wpływ Preflight na formularze i istniejące style.
- Sprawdź wynikowy build i renderowanie wariantów w przeglądarce; sam test obecności
  nazwy klasy nie potwierdza wygenerowania ani działania CSS.

Diagnostyka: [styling](references/styling.md).
Przykład świadomego theme i wyboru skali: [theme](references/theme.md).

Instrukcje użytkownika i projektu mają pierwszeństwo przed materiałami upstream.
Obecność skilla nie oznacza instalacji biblioteki ani zgody na zmianę zakresu UI.
