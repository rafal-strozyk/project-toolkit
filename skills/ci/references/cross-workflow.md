# Oczekiwanie na inny workflow i jego artefakt

Ten wariant dotyczy artefaktu z innego workflow. Poniższa procedura służy do
zaprojektowania i sprawdzenia integracji w CI odbiorcy.

1. Ustal repo, workflow, zdarzenie, oczekiwany SHA/branch i konkretny run ID.
   Lista ostatnich sukcesów nie wystarcza do utożsamienia właściwego buildu.
2. Oczekuj na ten przebieg z limitem czasu. Rozróżnij status completed od
   conclusion success, failure, cancelled, skipped i timeout. Nie przechodź
   automatycznie na inny przebieg po błędzie lub braku artefaktu.
3. Sprawdź wynik wymaganych jobów oraz run attempt. Sam brak joba lub pominięcie
   wymaganej bramki nie oznacza jej zaliczenia. Jeśli potrzebujesz wcześniejszego
   artefaktu niż koniec workflow, zdefiniuj jawnie gotowość producenta i zakres
   dalszych bramek; nie publikuj po samym pojawieniu się pliku.
4. Pobierz nazwany artefakt z ustalonego repo/run. Zweryfikuj pochodzenie,
   wymagane pliki, retencję i próbę. Zmiana run/attempt wymaga ponownej oceny.
5. Dobierz minimalne uprawnienia. Dane/artefakty z niezaufanego PR nie mogą
   samodzielnie uruchamiać kodu z sekretami lub uprawnieniami publikacji.

GitHub CLI: gh run watch RUN_ID --exit-status może czekać na wskazany przebieg;
ustal zewnętrzny limit oczekiwania zamiast nieskończonego ponawiania.
Zdarzenie workflow_run uruchamia odbiorcę po zdarzeniu producenta, ale odbiorca
musi osobno sprawdzić wynik i tożsamość kodu. Nie zakładaj, że domyślny SHA
odbiorcy jest SHA producenta. Przed wyborem mechanizmu sprawdź dostępne
uprawnienia tokenu i ograniczenia źródła zdarzenia.

Źródła: [workflow_run](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#workflow_run),
[gh run watch](https://cli.github.com/manual/gh_run_watch),
[artefakty](https://docs.github.com/en/actions/tutorials/store-and-share-data).
Nie wykonuj tych operacji na cudzym lub produkcyjnym repo przez sam odczyt skilla.
