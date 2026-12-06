# Próba konwencji constants i helperów deepFreeze

Płaski `HTTP_STATUS` używa `Object.freeze`. `deepFreeze` jest opcjonalnym
helperem dla zagnieżdżonych danych i działa bez Vue.
[Konwencja i kontrakt](../../skills/code-quality/references/constants.md).

Zachowane testy w project/ sprawdzają obie implementacje JS/TS z assets biblioteki:
44 przypadki wykonania i dwa kontrakty typów sprawdzane przez `tsc`. Wykonano Vitest 5.1.0 i tsc 6.0.3 strict
z allowJs/checkJs na Node 26.13.1; oba sprawdzenia zakończyły się kodem 0.
Zakres: niezmienność obiektów/tablic, zamrażanie w miejscu, aliasy, cykle,
powtórne zamrażanie, płytko zamrożony rodzic, klucze symboliczne i nieenumerowalne,
prototyp null, prymitywy, odrzucenie nieobsługiwanych typów/accessorów bez
wywoływania getterów oraz brak częściowego zamrażania przy nieobsługiwanych danych.
Typy sprawdzają zagnieżdżone readonly/literały/tuple i płaski status 400 bez as const.

Niezależny drugi agent przygotował dodatkowy scenariusz współdzielonych limitów,
20 000-poziomowy graf, sparse array i accessor tablicy oraz sprawdził readonly
wyniku kompilatorem. Łącznie 57/57 przypadków i typecheck przeszły. Własne sondy
tego agenta były w katalogu tymczasowym, nie są częścią zachowanego zestawu.

Potwierdzone granice: obiekty/tablice z innego realm są odrzucane. Proxy jest
poza kontraktem i nie można go niezawodnie wykryć; jego pułapki mogą wykonać kod
lub przerwać zamrażanie już po walidacji, pozostawiając częściowy efekt. Nie
przedstawiamy helpera jako transakcji ani zabezpieczenia niezaufanego kodu.
Readonly TypeScript dotyczy zwróconego typu; wcześniejsze aliasy nadal mogą
mieć typ mutowalny, choć runtime odrzuci modyfikację zamrożonych danych.
JS JSDoc zachowuje T bez głębokiego readonly; mechanizm runtime jest taki sam.

Z korzenia toolkitu uruchom `pnpm check:examples constants`. Komenda tworzy
kopię tymczasową, instaluje zależności z [lockfile](project/pnpm-lock.yaml)
i uruchamia 44 testy Vitest oraz typowanie, które obejmuje pliki `*.types.ts`.

W projekcie odbiorcy wybierz jeden wariant helpera, umieść go w utils/deepFreeze.js/.ts
i dopasuj importy speca do przyjętej struktury.

JS i TS są w odrębnych katalogach assets, by TypeScript nie podmieniał pliku .js
jego sąsiednim odpowiednikiem .ts podczas rozwiązywania importów w próbie.
Helpery i testy obejmuje `pnpm lint:code`. Testy tej próby sprawdzają
kontrakt helperów.
