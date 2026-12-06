# Review interfejsu — podstawa ogólna i Vue

Dobierz sprawdzenia do zmienianego zakresu i wymaganych stanów. Odnotuj źródło
ustaleń wizualnych; review nie ustanawia zgody na redesign ani inny styl tekstu.

- Semantyka i dostępne nazwy: akcje jako przyciski, nawigacja jako linki,
  etykiety pól, hierarchia nagłówków i tekst alternatywny odpowiedni do roli obrazu.
- Klawiatura i fokus: widoczny fokus, logiczna kolejność, obsługa zamykania
  dialogów i powrotu fokusu. W Vue Router oceń fokus po zmianie widoku i możliwość
  pominięcia powtarzalnej nawigacji; dobierz zachowanie do konkretnego ekranu.
- Formularze: powiązane opisy i błędy, sensowne type/autocomplete, odnalezienie
  błędu oraz stan oczekiwania zgodny z kontraktem operacji.
- Stany i treść: loading/empty/error/disabled, długie teksty, mały ekran,
  zoom, kontrast i preferencja reduced-motion. Nie oceniaj tylko idealnego zrzutu.
- Vue: korzystaj z właściwych bindingów, zdarzeń i refów. Nie przenoś mechanicznie
  onChange, useState lub suppressHydrationWarning z porad Reactowych.

Raportuj miejsce, problem, skutek i zalecaną poprawkę. Oddziel ustalone błędy,
preferencje projektu oraz elementy nieweryfikowane. Kontrola kodu i test DOM
nie dowodzą pełnej dostępności, wyglądu lub zgodności ze standardem.
Sprawdzenie klawiatury i renderowania wykonuj w przeglądarce, gdy należy do zakresu.

Źródła do dobrania według problemu:

- [Vue — Accessibility](https://vuejs.org/guide/best-practices/accessibility.html):
  semantyczne formularze, struktura treści i fokus związany z nawigacją.
- [W3C WAI — Tutorials](https://www.w3.org/WAI/tutorials/): ogólne wzorce
  dostępnych formularzy, obrazów, tabel, menu i struktury strony.

To referencja naszej metody review, nie kopia dokumentacji i nie automatyczny
pełny audyt WCAG. Opcjonalny materiał Vercel nie jest jej wymaganiem.
