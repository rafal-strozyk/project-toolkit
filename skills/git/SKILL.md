---
name: git
description: Przygotowanie spójnego zakresu i wiadomości commitów oraz ocena zmian historii; opcjonalne zasady Conventional Commits i akceptacji planu.
---

# Praca z Git

Sprawdź status, diff roboczy, staged oraz nowe pliki. Grupuj według celu,
nie liczby plików. Zachowaj cudze zmiany i wcześniejszy staging. Dodawaj konkretne
ścieżki lub fragmenty; po stagingu sprawdź indeks i pozostały diff.

Dla współdzielonej historii preferuj nowy commit. Przebudowa lokalnej serii wymaga
oceny publikacji, zachowania wszystkich zmian i możliwości powrotu. Nie wyciągaj
wniosku o braku publikacji wyłącznie z tego, że agent nie wykonał push.

[Nasze zasady commitowania](references/conventions.md) obejmuje Conventional
Commits, wiadomości po angielsku, zatwierdzenie pełnego planu przed commitem
oraz publikowanie przez użytkownika. Stosuj go po przyjęciu przez projekt;
bez tego uprawnienia i konwencje odczytaj z instrukcji projektu i polecenia użytkownika.
Sam odczyt skilla nigdy nie udziela zgody na commit, amend, rebase ani push.
Jeśli projekt przyjął wymóg akceptacji planu, polecenie „commit” wydane przed
jego przedstawieniem rozpoczyna przygotowanie propozycji. Przedstaw plan,
zakończ odpowiedź i poczekaj na osobną akceptację wykonania; wcześniejsze
polecenie nie zatwierdza planu przedstawionego dopiero później.

Dobierz kontrole do zmiany z konfiguracji repozytorium; nie zakładaj nazw skryptów
ani menedżera. Po operacji podaj wynik i pozostały stan roboczy.

## Pierwszeństwo ustaleń

Instrukcje użytkownika, ustalenia i rzeczywista konfiguracja projektu mają
pierwszeństwo przed przykładami upstream. Przyjęte konwencje biblioteki stosuj
wyłącznie w wybranym zakresie. Konflikt nazwij i rozwiąż w kontekście zadania;
nie zmieniaj projektu ani importowanych materiałów tylko dla zgodności ze snapshotem.
