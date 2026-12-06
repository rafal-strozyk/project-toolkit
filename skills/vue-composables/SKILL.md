---
name: vue-composables
description: Wydzielanie reaktywnej logiki Vue, dobór zakresu stanu i sprzątanie efektów.
---

# Composables

Wzorce wejść: [adaptable composable](../../upstream/vuejs-ai/create-adaptable-composable/SKILL.md).
Używaj MaybeRefOrGetter, gdy konsumenci potrzebują reaktywnych wejść, nie jako
obowiązkowej komplikacji każdego API.

Wydzielaj spójną odpowiedzialność wraz z jej stanem, akcjami i cleanup.
Zwykła funkcja bez reaktywności może pozostać utility. Nie przenoś całego skryptu
widoku do jednego kontrolera o wielu niepowiązanych zadaniach.

Określ, czy stan powstaje per wywołanie, per provider czy per aplikacja. Nie twórz
singletona przez przypadek; kilku konsumentów osobno wywołujących composable
może otrzymać niezależne stany. Zachowaj reaktywne wejścia i wyjścia.
Sprzątaj listenery, timery i operacje asynchroniczne zgodnie z ich cyklem życia.

Na przykład `useCatalogFilters()` może przechowywać filtry, wyliczać widoczne
wyniki i resetować ustawienia. Te czynności mają wspólny cel. Logowanie
i analitykę obsłuż osobno. Dwa niezależne panele filtrów powinny domyślnie
mieć osobny stan przy każdym wywołaniu. Jeśli panele mają się synchronizować,
przekaż im świadomie ten sam stan ze wspólnego komponentu, providera lub store’a.

Przed implementacją sprawdź już dostępne composables. VueUse i Pinia są
opcjonalnymi rozwiązaniami, ich obecności nie zakładaj. Nasza konwencja do
przyjęcia to jawne importy i pliki `src/composables/useNazwa.ts` w TypeScript
lub `src/composables/useNazwa.js` w JavaScript.

Przy pracy nad komponentem stosuj przyjęte [konwencje Vue](../vue/references/conventions.md).
Jeśli piszesz test composable, skorzystaj ze [skilla testing](../testing/SKILL.md)
i dobierz środowisko testu do zależności composable.

Ustalenia użytkownika i projektu mają pierwszeństwo przed przykładami. Sprawdź
wersje w konfiguracji; sam odczyt skilla nie upoważnia do instalacji, zmiany
zabezpieczeń ani publikacji.
