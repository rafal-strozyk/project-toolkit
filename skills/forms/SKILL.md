---
name: forms
description: Formularze Vue, dostępność, błędy pól i asynchroniczny submit; wariant VeeValidate 4/Zod 3/shadcn-vue.
---

# Formularze

Wariant integracji: Vue, shadcn-vue, VeeValidate 4 i Zod 3 z adapterem
@vee-validate/zod. Stosuj go po wyborze tego zestawu przez projekt;
nie zakładaj instalacji ani aktualnego statusu innych majorów.
[Przykład integracji](references/shadcn-vee-validate.md) wymaga zgodności
VeeValidate/adaptera/Zod, bez wymuszania niezgodnych peer dependencies.

- Oddziel dane wejściowe od wartości wysyłanych do API. Puste pole liczbowe nie
  musi oznaczać zera, a brak wartości nie zawsze oznacza `null`.
- Uzgodnij, kiedy pojawiają się błędy: blur, submit lub zmiana po pierwszym błędzie.
  Walidacja klienta poprawia UX; backend nadal waliduje dane i uprawnienia.
- Każde pole ma etykietę, stabilne id i powiązany opis błędu. Używaj właściwych
  `type`, `autocomplete`, `inputmode`, `aria-invalid` oraz `aria-describedby`.
- Submit wykonuj przez `<form>`; obsłuż Enter, stan oczekiwania i podwójne wysłanie.
  Zdefiniuj zachowanie po sukcesie i błędzie, zachowując wpisane dane przy awarii.
- Mapuj błędy backendu na znane pola i komunikat ogólny dla reszty.
  Zapewnij odnalezienie pierwszego błędu przez użytkownika klawiatury.
- Reset i zmiana edytowanego rekordu muszą świadomie obsługiwać niezapisane dane.
- Nie loguj wrażliwych wartości i nie zapisuj formularza w storage bez wymagania.
- Testuj korektę błędu, sukces, awarię serwera i ponowny submit. Sprawdź fokus
  oraz użycie klawiatury w przeglądarce.

Oficjalne źródła do wyboru rozwiązania:
https://vee-validate.logaretm.com/ oraz https://zod.dev/.
Weryfikuj wersje i potrzebę adapterów; nie kopiuj instrukcji innej wersji major.

Instrukcje użytkownika i projektu mają pierwszeństwo przed materiałami upstream.
Obecność skilla nie oznacza instalacji biblioteki ani zgody na zmianę zakresu UI.
