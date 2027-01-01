# Praca z biblioteką

Przy planowaniu rozwoju biblioteki zajrzyj do [propozycji rozwoju](DEVELOPMENT-PROPOSALS.md).
Przy rozwijaniu biblioteki stosuj [przewodnik rozwoju](DEVELOPMENT-WORKFLOW.md).

Przy doborze materiałów do projektu zacznij od [przewodnika adopcji](ADOPTION-GUIDE.md).
Skorzystaj z [indeksu w README](README.md#katalog-materiałów) i [katalogu](catalog.json).
Instrukcje dotyczące tworzenia biblioteki nie oznaczają przyjęcia jej konwencji
w innym projekcie.

- Prowadź jeden wątek naraz. Jeśli bieżący krok czeka na decyzję użytkownika,
  skup odpowiedź na tej decyzji. Przejdź do kolejnego tematu po zamknięciu
  bieżącego, chyba że użytkownik poprosi o równoległą pracę albo taki tryb
  wynika z uzgodnionego planu.
- Nie wykonuj push ani commitów bez zatwierdzenia konkretnego, wcześniej
  przedstawionego planu przez użytkownika. Polecenia „commit”, „zacommituj”
  lub „push” wydane przed przedstawieniem planu oznaczają przygotowanie
  propozycji, nie zgodę na wykonanie operacji. Pokaż zakres plików, podział
  na commity i dokładne wiadomości; dla pusha także remote i gałąź.
  Następnie zakończ odpowiedź i poczekaj na osobną, wyraźną akceptację wykonania.
  Zgoda na implementację, brak sprzeciwu ani polecenie poprzedzające plan
  nie zastępują tej akceptacji. Zmiana zakresu, podziału lub wiadomości
  wymaga ponownego przedstawienia planu i zatwierdzenia.
- Pisz skille, referencje i przykłady tak, aby odbiorca mógł ich użyć z
  materiałami toolkitu i konfiguracją własnego projektu. Uzasadnienia,
  wymagania i wyniki prób mają być zrozumiałe bez dostępu do repo źródłowego.
  Pochodzenie materiałów zapisuj w metadanych.
- Oddziel wymogi technologii, nasze konwencje i rekomendacje. Nie przenoś stanu,
  adresów ani zgód konkretnego projektu do wspólnych instrukcji.
- Pod żadnym pozorem nie umieszczaj w toolkicie ścieżek do rzeczywistych
  lokalnych plików i katalogów ani danych wrażliwych, w tym loginów,
  tokenów i prywatnych adresów. Zasada obowiązuje w instrukcjach,
  przykładach, konfiguracjach, raportach i logach. Używaj ścieżek względnych
  lub neutralnych przykładów. Przed dodaniem materiału usuń rzeczywiste
  ścieżki lokalne i dane wrażliwe.
- Nowy skill wpisz do README.md oraz catalog.json. Referencje muszą być osiągalne
  z jego wejścia; nie dodawaj pustych katalogów ani placeholderów.
- Importy upstream zachowuj bez zmian; aktualizuj przez przegląd diffu, licencji,
  rewizji i integralności. Nie przeliczaj hashy, by ukryć różnice.
- Wersje API sprawdzaj przed zmianą porad technologicznych. Utrzymuj zakres
  zgodności; obecność skilla nie upoważnia do instalacji czy zmiany zabezpieczeń.
- Przy przygotowaniu i publikacji wydania stosuj [przewodnik wydania](RELEASE-GUIDE.md).
  Domknij kontrole dokładnego commita kandydata przed utworzeniem tagu.
- Po zmianie uruchom `pnpm validate:skills` oraz kontrole właściwe dla plików:
  `pnpm format:check` i `pnpm lint:markdown` dla Markdownu, `pnpm lint:code`
  dla plików JS, TS i Vue. Walidator działa też przez `node scripts/validate-skills.mjs`.
  Nie formatuj snapshotów upstream.
