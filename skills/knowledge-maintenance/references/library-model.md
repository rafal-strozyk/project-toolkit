# Nasz model wspólnej biblioteki

Do biblioteki trafiają ogólne praktyki, wiedza technologiczna i jawnie oznaczone
konwencje do ponownego użycia. Produkt, konfiguracja, zgody i stan projektu
pozostają lokalnie. Dziel treść wewnątrz pliku, jeśli łączy te warstwy.
Samowystarczalny przykład może pozostać, ale nie definiuje wymagań odbiorcy.

Agent rozpoznaje technologie, wersje, zadanie i istniejące zasady projektu,
dobiera skille, warianty, konwencje i potrzebne zasoby oraz przedstawia krótko
uzasadniony zestaw z konfliktami i skutkami przyjęcia. Użytkownik nie musi czytać
biblioteki ani sam wybierać skilli. Istotne decyzje nieobjęte wcześniejszym
upoważnieniem agent przedstawia łącznie do uzgodnienia; nie pyta ponownie
o stosowanie już przyjętych reguł. Agent zapisuje przyjęty zakres i odstępstwa.
Obecność materiału
nie oznacza przyjęcia jego technologii. Wymogi narzędzia odróżniaj od preferencji
i rekomendacji. Przy sprzeczności sprawdź kod i ustalenia zamiast zmieniać
konfigurację lub zabezpieczenia dla zgodności z poradą upstream.

Przyjmujemy wybraną kopię materiałów w repo odbiorcy z jednej rewizji biblioteki,
z kompletem wymaganych skilli, referencji, konfiguracji, skryptów i licencji.
Checkout powinien pozwalać pracować bez pobierania instrukcji z ruchomego main.
Zapisz repo źródłowe, pełny SHA i listę plików/integralność. Tag może być etykietą,
nie zastępuje pełnej rewizji. Nie obejmuj cudzych importów własną licencją.

W project-toolkit katalog opisuje requiredSkills, requiredUpstream i warianty lektury;
optionalUpstream to dodatkowy wybór. Aktualny model kopiuje cały skill, wymagane
zależności i pełne importy. Częściowy importer nie jest wdrożony. Ścieżki i narzędzie
instalacji są decyzją integracji, nie obietnicą działania przez sam odczyt katalogu.

Lokalne ustalenia i odstępstwa zapisuj oddzielnie od importowanej kopii, z powodem.
Przydatną szerzej poprawkę wprowadź w źródle biblioteki, potem przyjmij nową rewizję.
Pilną poprawkę można opisać lokalnie; po imporcie usuń zbędne odstępstwo.
Aktualizacja wymaga przeglądu różnic, licencji, zgodności i lokalnych decyzji.
Nie aktualizuje automatycznie zależności aplikacji ani jej konfiguracji.

Przewodnik odbiorcy wskazuje wybrany zestaw i lokalne reguły, nie duplikuje
całej biblioteki. Import nie ustanawia zgody na instalację, commit lub publikację.
