---
name: vueuse
description: Dobór i używanie composables VueUse na podstawie zainstalowanej wersji i wymaganej reaktywności.
---

# VueUse

Sprawdź instalację i wersję. Dla znanej funkcji czytaj bezpośrednio referencję
w [indeksie VueUse](../../upstream/vueuse/vueuse-functions/SKILL.md), dla nieznanej
szukaj słowa kluczowego w indeksie. Nie ładuj całego katalogu funkcji.

Snapshot nie potwierdza bieżącej sygnatury. Porównaj API z zainstalowanymi typami
oraz https://vueuse.org/. Nie zakładaj działania na podstawie nazwy.
Zanim napiszesz odpowiednik, sprawdź dostępne composables dla konkretnej potrzeby.
Nie dodawaj biblioteki dla trywialnej funkcji tylko dlatego, że istnieje skill.

Ustal reaktywność, moment wykonania i cleanup. Dla composable zależnego
od API przeglądarki, np. `window` lub `localStorage`, sprawdź dostępność API
w testach, a w projekcie z SSR także podczas renderowania na serwerze.
Sprawdź, kiedy composable odczytuje dane i jak zachowuje się bez tego API.

Przy storage ustal, które pola utrwalać, jak długo i kiedy je usunąć.
Motyw interfejsu może przetrwać odświeżenie. Obsługa poświadczeń wynika
z osobnego modelu sesji. Jeśli projekt używa Pinia, zobacz też
[trwałość stanu](../pinia/SKILL.md#trwałość-stanu).

Nasza konwencja do przyjęcia: jawne importy, o ile projekt nie ustalił
innego mechanizmu.

Ustalenia użytkownika i projektu mają pierwszeństwo przed przykładami. Sprawdź
wersje w konfiguracji; sam odczyt skilla nie upoważnia do instalacji, zmiany
zabezpieczeń ani publikacji.
