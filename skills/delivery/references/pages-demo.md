# Wariant SPA/demo/MSW na Cloudflare Pages

Używaj tylko gdy projekt wybrał ten hosting i wariant aplikacji. To metoda kontroli,
nie kopia domenowych tras ani polecenie zmiany planu lub konfiguracji hostingu.

Ustal komendę buildu, wynik i wersje narzędzi z repo. Jeśli CI publikuje gotowy
artefakt, sprawdź niezależne buildy Git na hostingu, aby nie uruchamiać innego procesu
publikacji niż uzgodniony. Wyłączenie takiego procesu w jednym projekcie nie jest
zgodą na zmianę ustawień kolejnego.

Demo z MSW wymaga jawnego włączenia mocków w buildzie i publicznego workera
JavaScript. Stan mocków w przeglądarce nie staje się backendem. Sprawdź zachowanie
API również bez aktywnego Service Workera; odpowiedź mocka nie dowodzi reguł hostingu.
Nie kopiuj domenowych endpointów/resetu/sesji z innej aplikacji.

Dla history SPA rozdziel: istniejące pliki, brakujące zasoby, API i trasy UI.
Domyślny fallback może zwrócić HTML tam, gdzie potrzebne jest 404 lub JSON.
Jeżeli projekt używa workera Pages advanced mode, sprawdź routes, przekazywanie
ASSETS, metody GET/HEAD oraz rzeczywiste statusy. Reguła traktująca kropkę w URL
jako plik jest decyzją kontraktu tras, nie uniwersalnym standardem.

Kontrolę reguł Pages wykonuj na właściwym emulatorze/hostingu; Vite preview
nie odtwarza funkcji Pages. Sprawdź cache HTML i workera, deep link, reload,
brakujące zasoby i rozdział API. Dla demo zweryfikuj reset i izolację danych według
jego kontraktu. Przejście na prawdziwy backend wymaga też planu wcześniejszego MSW.

Źródła do sprawdzenia wybranego wariantu:
[serwowanie stron](https://developers.cloudflare.com/pages/configuration/serving-pages/),
[advanced mode](https://developers.cloudflare.com/pages/functions/advanced-mode/),
[wersje narzędzi](https://developers.cloudflare.com/pages/configuration/build-image/).
