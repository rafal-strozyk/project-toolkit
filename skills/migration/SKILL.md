---
name: migration
description: Analiza i migracja istniejącej aplikacji z zachowaniem uzgodnionych zachowań; opcjonalne A/B z Tailwind i porównania pikseli z Playwright.
---

# Migracja istniejącej aplikacji

Odczytaj lokalny punkt wznowienia i ustal źródło. Brak źródła zgłoś po sprawdzeniu
kodów, zasobów i dostępnych referencji; nie odtwarzaj produktu z nazwy lub pamięci.
Zachowaj źródło do porównań i czytaj instrukcje analizowanego repo. Nie modyfikuj
go przypadkowo przy inicjalizacji narzędzi docelowych.

Przed przeniesieniem funkcji znajdź trasy, punkty wejścia, komponenty, dane
i zależności. Opisz scenariusze, walidację, uprawnienia, stany i URL.
Rozdziel UI, serwer/API, bazę, autoryzację i infrastrukturę. Prototyp pomaga
poznać zachowanie, ale nie zatwierdza docelowego kontraktu backendu.

Przenoś spójny przebieg zamiast mechanicznie konwertować katalog. Hooks React
i composables Vue nie mają identycznego modelu. Mapuj bibliotekę na potrzebną
funkcję, nie instaluj całego manifestu źródła. Zachowuj potwierdzone zachowanie,
loading, empty i błędy. Zapisuj akceptację, różnice, niewiadome i źródła decyzji.

Wygląd ma kryteria właściwe dla zadania. Migracja nie jest zgodą na redesign
lub zastąpienie wzorca domyślnym komponentem. Przy wymaganiu zgodności porównuj
wiarygodne referencje, a wynik funkcjonalny raportuj oddzielnie od wizualnego.

Na początku dobierz i zaproponuj metodę odbioru wyglądu. Przy migracji istniejącego
UI do Tailwinda zaproponuj A/B, jeśli zakres dopuszcza późniejsze dostosowanie skali.
Wyjaśnij cel obu etapów, wymagane dowody i różnice do uzgodnienia. Gdy wymagany jest
końcowy wygląd 1:1, proponuj odtworzenie i porównanie pikseli; B wymaga osobnego
dopuszczenia zmian. Szczegółowe przypadki doboru opisuje referencja A/B.
Uwzględnij istniejące decyzje; nie pytaj ponownie o już przyjętą metodę.

Nasza opcjonalna konwencja [A/B](references/visual-ab.md) wymaga odtworzenia
1:1, a potem osobnego dostosowania do Tailwinda. Stosuj tylko po przyjęciu tego
wariantu przez projekt. Zwykła migracja lub wybór skilla nie narzuca A/B ani
nie udziela zgody na tolerancję różnic. Przy przyjętym wariancie obowiązują
oba etapy i odbiór całego ekranu. Zapisz postęp i następny krok między sesjami.

Przy migracji wymagającej porównania wyglądu zaproponuj odpowiedni wariant
[porównań pikseli z Playwright](references/visual-comparison.md). Referencja
zawiera komplet konfigurowalnych assets: zrzuty źródła/A/B, dokładny diff RGB,
metryki geometrii i raport do ręcznej oceny. Gdy projekt już przyjął tę metodę,
stosuj ją bez ponownego pytania o każdą regułę. Nie wymuszaj jej przy zadaniu,
które nie obejmuje takiego porównania. Sukces generatora nie jest odbiorem UI.

Instrukcje użytkownika i projektu mają pierwszeństwo. Nie wyciągaj zgody na
zmianę produktu, technologii lub publikację z samego odczytu materiałów.
