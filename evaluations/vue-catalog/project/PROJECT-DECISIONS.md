# Decyzje projektu próbnego

Używamy lokalnego pilotażu project-toolkit: vue, testing i git wraz z ich referencjami.
Przyjęto Composition API/TS, template → script, strukturę komponentów z publicznym
indeksem oraz lustrzane tests/ i nazwy describe. Przyjęto profil Conventional
Commits i plan bez wykonania commitów. Wybrano jsdom dla wszystkich trzech speców,
ponieważ montują komponenty, ale nie używają HTTP. Bez Pinia, Query, MSW i Tailwinda.

Warunek funkcjonalny: filtr tekstowy bez rozróżniania wielkości liter i z trim,
opcjonalnie tylko dostępne produkty. Reaktywna podmiana produktów od rodzica
aktualizuje wyniki. Dwie instancje mają niezależne filtry. Brak wymagań wyglądu.
