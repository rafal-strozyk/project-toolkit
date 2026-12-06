# Decyzje projektu przy wyborze biblioteki

Agent przygotowuje ten zapis w repozytorium odbiorcy na podstawie analizy
projektu i uzgodnionego zestawu. Użytkownik rozstrzyga istotne otwarte decyzje,
nie wypełnia katalogu skilli ani nie musi czytać całej biblioteki.
Propozycje oddziel od przyjętych ustaleń; po uzgodnieniu zaktualizuj ich status.

- Źródło biblioteki i pełny SHA wybranej rewizji.
- Przyjęte skille, warianty, wymagane referencje i importy według catalog.json.
- Przyjęte konwencje; pozostałe materiały nie stają się obowiązującymi zasadami.
- Wersje technologii i rzeczywiste komendy kontroli z konfiguracji projektu.
- Granice uprawnień: commitowanie, publikacja i instalacja zależności.

Przechowuj kopię wybranych materiałów w projekcie. Aktualizację przyjmuj po
przejrzeniu różnic, zgodności i lokalnych odstępstw; zachowaj komplet linkowanych
referencji i plików licencyjnych. Ten szablon nie ustanawia uprawnień do operacji.

## Lokalne odstępstwa od skilli

W `AGENTS.md` lub odpowiadającym mu pliku instrukcji wskaż tę sekcję jako
miejsce do sprawdzenia przed użyciem importowanego skilla. Dla każdej pozycji
podaj status, skill i konkretną regułę źródłową, lokalną dyrektywę, zakres,
powód i właściciela decyzji. Zapisuj tu również propozycje, wyraźnie
oznaczając ich status. Agent stosuje tylko odstępstwa przyjęte dla danego zakresu.

Przykład wpisu do zastąpienia decyzją odbiorcy:

- **Status:** przyjęte.
- **Reguła źródłowa:** `testing/references/conventions.md`, lustrzany układ
  testów jednostkowych w katalogu `tests/`.
- **Dyrektywa lokalna:** umieszczaj test jednostkowy obok testowanego pliku.
- **Zakres:** testy jednostkowe w `src/`.
- **Powód i właściciel:** repozytorium stosuje już colocation testów,
  decyzja opiekuna projektu.
