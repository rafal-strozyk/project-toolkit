# Strategia i fixtures

Dobieraj poziom do ryzyka: czysta reguła — jednostkowy; renderowanie i interakcja
— komponent; komponent z API — integracja; nawigacja, fokus i layout — przeglądarka.
Test ma wykrywać istotny błąd zachowania i tolerować zmianę wewnętrznej implementacji.
Snapshot i coverage wspierają ocenę, nie zastępują asercji; 100% nie jest celem samym w sobie.

Asercję przypisz do właściciela zachowania. Rodzic nie powinien powtarzać
szczegółów testów dzieci. Pełny przepływ przez kilka warstw nazwij integracyjnym
lub E2E. Przy naprawie dodaj regresję, jeśli sensownie odtwarza błąd; nie testuj
konfiguracji przez porównywanie jej tekstu z kopią oczekiwanej implementacji.

Fixture może przygotować konto i profil bez logowania i zapisu profilu przez HTTP, gdy test
sprawdza dalszą operację. Samą operację i jej skutki weryfikuj przez rzeczywistą
warstwę objętą testem. Zachowaj osobne testy pełnego przebiegu. Izoluj mutowalne
dane i kontroluj zegar. Reset handlerów nie resetuje danych. Helper z jednym
odbiorcą zostaw lokalnie; nie dodawaj endpointu aplikacji tylko dla przygotowania testu.
Fixture musi tworzyć poprawny stan domenowy, z zachowaniem wymaganych zależności
między danymi. Bezpośrednie przygotowanie stanu wiąże test z jego wewnętrzną
strukturą; oceń ten koszt utrzymania przed zastąpieniem przygotowania przez publiczne API
bezpośrednią fixture.
Przed obietnicą przyspieszenia zmierz powtarzalne przebiegi; mniej requestów
nie dowodzi szybszego całego zestawu.

Weryfikacja funkcjonalna i wizualna mają osobne wyniki. Zielony test DOM lub E2E
nie potwierdza zgodności ze wzorcem graficznym. Porównuj te same stany, dane,
viewporty i załadowane zasoby; nie zmieniaj baseline lub progów, by ukryć regresję.
