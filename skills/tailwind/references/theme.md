# Skala i theme — nasza konwencja wyboru

Najpierw sprawdź standardową skalę i line-height, nie tylko przybliżony font-size.
Gdy zakres dopuszcza drobną różnicę, porównaj np. źródłowe 27px z text-3xl,
zamiast automatycznie dodawać text-[27px]. To przykład oceny, nie obowiązkowy
zamiennik dla każdego 27px ani zgoda na naruszenie wymogu pixel perfect.

Powtarzalna wartość może ujawniać wspólną decyzję projektu. Nazwij jej znaczenie:
kolor akcji/marki, font czy świadomy wymiar. Najpierw oceń istniejącą skalę.
Sama duplikacja nietypowej liczby nie uzasadnia tokenu text-brand-27 lub p-brand-23.
Jeśli decyzja jest świadoma, utrzymuj wspólny token, zamiast duplikować arbitralne
klasy. Zwykła zmienna CSS i zmienna theme generująca utilities mają różne role.

Przykład palety ilustracyjnej Tailwind v4, bez tokenów konkretnego produktu:

```css
@import "tailwindcss";

@theme {
  --color-brand-action: #2563eb;
}
```

```html
<button class="rounded-lg bg-brand-action px-6 py-3 text-base">Zapisz</button>
<a class="text-brand-action" href="/help">Pomoc</a>
```

Pełny import `@import "tailwindcss"` włącza Preflight. Jeśli Tailwind jest już
skonfigurowany w projekcie, dodaj token do istniejącego bloku `@theme` i zachowaj
dotychczasowe importy.

Preferuj standardowe px-6/py-3/text-base. Arbitralny wymiar lub SCSS wymaga
konkretnego powodu, np. nietypowej dekoracji lub ścisłego kontraktu wyglądu.
Nie twórz .hero-title z @apply wyłącznie do ukrycia utilities. Powtarzalny element
z własną odpowiedzialnością wydziel w komponent lub istniejący system wariantów.

Źródła API: [theme variables](https://tailwindcss.com/docs/theme),
[wykrywanie klas](https://tailwindcss.com/docs/detecting-classes-in-source-files).
Preferencja skali przed arbitralnymi wartościami jest naszą konwencją, nie
zakazem arbitralnych klas narzucanym przez Tailwind.
