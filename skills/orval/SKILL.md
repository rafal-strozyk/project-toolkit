---
name: orval
description: Generowanie klienta API i schematów Zod z OpenAPI, integracja Axios przez mutator i testowanie walidacji odpowiedzi.
---

# Orval

Użyj, gdy projekt przyjął OpenAPI jako źródło kontraktu i chce generować klienta
lub walidatory. Wybierz generator transportu, sposób integracji ze wspólnym
klientem oraz wersję składni Zod pasującą do projektu.

- Wygenerowane typy opisują deklarowany kontrakt w TypeScript. Odpowiedź HTTP
  traktuj jako `unknown` na granicy walidacji i zwracaj wynik parsowania.
- Przy wspólnej instancji Axios podłącz ją przez mutator. Dopasuj zwracaną
  postać do klienta wygenerowanego przez Orval. Jeśli mutator zwraca samo
  `response.data`, waliduj je w funkcji konkretnej operacji przed oddaniem
  wyniku widokowi lub cache. Tylko mutator znający kontrakt danej operacji
  może sam dobrać jej schemat.
- Generuj kod z przypiętej specyfikacji i wersji Orval. W projekcie sprawdź
  wygenerowaną sygnaturę, wywołanie parsera oraz przypadki zgodnej i wadliwej
  odpowiedzi. Przy `oneOf` zweryfikuj, czy schemat zachowuje oczekiwaną
  rozłączność wariantów.

[Próba Axios i Zod](references/axios-zod.md) pokazuje działającą konfigurację,
miejsce walidacji i testy enumów oraz rozłącznych wariantów `oneOf`.
Ogólne zasady granicy danych i transportu opisują
[kontrakty API](../api-contracts/SKILL.md) i [Axios](../axios/SKILL.md).
