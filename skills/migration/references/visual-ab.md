# Nasz opcjonalny wariant migracji wizualnej A/B

To metoda do jawnego przyjęcia przez projekt. Wymaga Tailwinda w etapie B;
[zasady skali i tokenów](../../tailwind/SKILL.md) są wymaganym materiałem tej paczki.
Ustalenia projektu określają dopuszczalne różnice, viewporty i scenariusze.
Nie przenoś do odbiorcy zgód, odbiorów i wartości konkretnego projektu źródłowego.

Do zebrania dowodów agent może zaproponować
[wariant Playwright z porównaniem pikseli](visual-comparison.md), obejmujący
konfigurowalne ujęcia źródła/A/B, diffy RGB, geometrię i zachowanie wzorców.
Jest narzędziem tej procedury, nie automatycznym odbiorem ani obowiązkową
instalacją dla każdej migracji.

## Kiedy proponować tę metodę

Agent dobiera metodę do celu zadania i istniejących ustaleń, zamiast jedynie
informować użytkownika, że A/B jest opcjonalne.

| Sytuacja                                                                  | Propozycja agenta                                                                     |
| ------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| Migracja istniejącego UI do Tailwinda z dopuszczalnym dostosowaniem skali | A/B: odtworzenie 1:1 i późniejsza osobna adaptacja                                    |
| Wymagana końcowa zgodność 1:1                                             | Odtworzenie i porównanie pikseli; B dopiero po dopuszczeniu różnic                    |
| Nowy interfejs bez źródła migracji                                        | Uzgodnienie wyglądu i późniejsze testy regresji, bez sztucznego etapu A               |
| Migracja bez wystarczających referencji                                   | Pozyskanie wzorca przed implementacją wyglądu; niezależne prace nad logiką mogą trwać |

Przedstaw cel etapów, potrzebne referencje i dowody oraz zakres różnic wymagających
uzgodnienia. Przyjęta już metoda pozostaje w mocy. Wybór Tailwinda nie ustanawia
zgody na zmianę wyglądu ani nie jest powodem dodania B do zadania wymagającego
końcowej zgodności 1:1. Nie twórz referencji A z nowego projektu.

## Jednostka pracy i zakres

Pracuj spójnymi sekcjami: sekcja A → porównanie i zapis wyniku → sekcja B →
porównanie i zapis wyniku → następna sekcja. Sekcja obejmuje współpracujące
komponenty. Mały ekran bez sensownego podziału może być jedną sekcją.
Nie czekaj z B na odtworzenie całej aplikacji. Po sekcjach porównaj cały ekran:
kompozycję, odstępy między sekcjami, responsywność i zachowanie.

**A:** odtwórz źródło 1:1. Zachowaj logo, fonty i metryki, paletę, proporcje,
layout, odstępy, cienie, obramowania, promienie, ikony, zdjęcia i interakcje.
Samo podobieństwo kart/palety nie wystarcza. Dokładny CSS/SCSS jest dopuszczalny
jako narzędzie odtworzenia; nie zastępuj go przed potwierdzeniem A przybliżoną skalą.

**B:** po porównaniu A wykonaj osobną, reviewowalną zmianę do standardowych
utilities. Ten etap ma uzgodniony z projektem zakres drobnych różnic skali,
np. wybór text-* zamiast odtwarzania nietypowego font-size. Zachowaj kompozycję,
hierarchię, markę i działanie. Nie wyciągaj zgody na dowolny redesign z samego
przyjęcia Tailwinda; skumulowane małe różnice też mogą wymagać korekty.
Nie pytaj ponownie o różnice już zatwierdzone w danym projekcie, ale nie rozszerzaj
ich poza zakres. Odłożonych funkcji nie odtwarzaj atrapą tylko dla zgodności zrzutu.

## Rozpoczęcie

1. Odczytaj właściwy HTML/style/zasoby i obejrzyj ekran lub wiarygodne zrzuty.
   Zapisz mapowanie źródła na właściwy ekran docelowy, bez pomylenia tras.
2. Utrwal referencje z pochodzeniem, trasą, stanem, danymi, viewportem i fontami.
   Zrzut z rozmowy/tymczasowego katalogu wymaga zachowania kopii i opisu przed pracą.
   Oddziel stronę od interfejsu przeglądarki. Pokryj rzeczywiście migrowane warianty.
3. Wskaż zatwierdzone różnice i braki. Brak wzorca blokuje wygląd tego wariantu,
   ale pozwala kontynuować niezależne HTTP/mocki/logikę/testy. Zapisz przeszkodę
   i warunek wznowienia, nie twórz zastępczego layoutu „na razie”.

## Porównanie i odbiór

Porównuj ten sam ekran, viewport, stan, scroll i porównywalne dane po załadowaniu
fontów/obrazów. Sprawdź desktop i mobile według przyjętego zakresu, również stany
interakcji. Zachowaj pary zrzutów, wynik nakładki/diffu i listę różnic z odniesieniem
do ustaleń. Odróżniaj różnice renderera od zmian projektu; nie ukrywaj ich progiem.

B porównaj z zachowanym A i źródłem, zapisując powody widocznych różnic.
Nie aktualizuj wzorca A do B tylko po to, aby test przeszedł. Bez lokalnego A
odtwórz je z odpowiedniego stanu kodu w osobnym checkoutcie; B nie jest wzorcem A.
Zachowaj oryginalne źródło i dowód A; osobny baseline B wymaga opisu różnic.

Status raportuj osobno dla A, B i całego ekranu. Zielony build, DOM/E2E lub brak
overflow nie potwierdzają zgodności wizualnej. Bez porównania raportuj etap jako
niezweryfikowany; samo A nie oznacza ukończenia B. Raport generatora nie jest
sam w sobie odbiorem UI. Commitowanie podlega lokalnym uprawnieniom projektu.

## Przechowywanie dowodów

Nasza konwencja do przyjęcia: referencje źródła, opisy i wyniki liczbowe w Git;
wygenerowane zrzuty wersji docelowej, baseline i diffy w ignorowanym katalogu
artefaktów lokalnych. Nie odblokowuj całej kopii źródła dla kilku dowodów.
Zapisz jak odtworzyć lokalne A; nie zastępuj go bieżącym B. Ścieżki i komendy
wyznacza projekt, nie przykładowy skrypt innej aplikacji.
