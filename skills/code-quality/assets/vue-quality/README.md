# Profil jakości Vue — pliki do świadomego przyjęcia

W v1 profil dystrybuujemy jako **pliki do skopiowania z przypiętej rewizji
toolkitu**. Przejrzyj je i dopasuj do konfiguracji odbiorcy. Zapisz pełny
SHA źródła zgodnie z [przewodnikiem adopcji](../../../../ADOPTION-GUIDE.md),
żeby później porównać zmiany przed aktualizacją.

Tę ścieżkę sprawdzono w [projekcie próbnym Vue](../../../../evaluations/vue-quality/README.md)
lokalnie i na GitHub Actions. Profil obejmuje konfigurację kilku narzędzi,
hook Git i skrypt formatowania. Także przy współdzielonym presecie ESLinta
odbiorca musi dostosować zakres typowania, hooki i polecenia projektu.
Kopie aktualizuje się osobno w każdym projekcie. Współdzielony preset ESLinta
warto ponownie rozważyć, jeśli kilka projektów będzie potrzebowało regularnych
aktualizacji tych samych reguł.

Profil zawiera 11 plików. Dziesięć skopiuj lub scal z konfiguracją odbiorcy
z zachowaniem ścieżek, w tym plików ukrytych. Zawartość
`package.fragment.json` scal z `package.json` odbiorcy.

| Plik                                                             | Zastosowanie                                                  |
| ---------------------------------------------------------------- | ------------------------------------------------------------- |
| [`eslint.config.js`](eslint.config.js)                           | Antfu, Vue/TS, formaty danych, type-aware lint i reguły stylu |
| [`.prettierrc.json`](.prettierrc.json)                           | Reguły formatowania CSS, SCSS, HTML i Markdown                |
| [`.prettierignore`](.prettierignore)                             | Wykluczenia z formatowania                                    |
| [`.editorconfig`](.editorconfig)                                 | Kodowanie, odstępy i końce linii w edytorze                   |
| [`.gitattributes`](.gitattributes)                               | Normalizacja końców linii i obsługa binariów w Git            |
| [`lint-staged.config.js`](lint-staged.config.js)                 | Kontrole i autofix plików w indeksie według rozszerzeń        |
| [`.husky/pre-commit`](.husky/pre-commit)                         | Uruchomienie `pnpm lint:staged` przed commitem                |
| [`scripts/format-vue-styles.mjs`](scripts/format-vue-styles.mjs) | Formatowanie bloków SCSS w komponentach Vue                   |
| [`tsconfig.json`](tsconfig.json)                                 | Tryb strict, aliasy i zakres kontroli TypeScript              |
| [`src/env.d.ts`](src/env.d.ts)                                   | Deklaracja modułów Vue                                        |
| [`package.fragment.json`](package.fragment.json)                 | Skrypty i wersje narzędzi do scalenia z `package.json`        |

Profil zakłada Vue i narzędzia wymienione we fragmencie manifestu.
Reguły stylu szablonów opisuje [referencja profilu](../../references/style.md).
Dostarczony `tsconfig.json` odwołuje się do typów `vite/client`, które pochodzą
z pakietu `vite`, oraz `node`, które dostarcza `@types/node` z fragmentu.
Jeśli projekt korzysta z Vite, upewnij się, że ma zgodną wersję w swoim
manifeście. Przy innym narzędziu buildu dopasuj `compilerOptions.types`
i zakres `tsconfig` do środowiska przed uruchomieniem kontroli typów.
Narzędzia buildu i testów dobierz do aplikacji.
Zgodność wersji Node, pnpm i narzędzi oceń względem środowiska odbiorcy.
Nie ma lockfile ani skopiowanych zgód allowBuilds — instalacja zależy od polityki
odbiorcy. Nie osłabiaj jej, gdy blokuje paczkę. Hook instaluje pnpm prepare,
a pre-commit wywołuje pnpm lint:staged. Wersja pnpm pochodzi z packageManager.

Przed użyciem sprawdź i dopasuj:

- tsconfig include/paths i type-aware files w ESLint do istniejących plików;
  alias w Vite musi odpowiadać aliasowi TS, jeśli projekt przyjął @.
- Dopasuj wykluczenia .skills/, project/, generowanego workera i artefaktów
  do układu odbiorcy. Obejmij kontrolą własny kod przykładów. Wyłącz kopie
  zewnętrznych materiałów z automatycznego formatowania i poprawiania.
- Porównaj regułę pnpm/yaml-enforce-settings z polityką odbiorcy. Konkretne
  zgody skryptów wynikają z jego polityki instalacji.
- Fragment package.json nie zawiera aplikacyjnych build/test/check: połącz je
  z rzeczywistymi poleceniami odbiorcy. Wzorzec check to lint → typy → testy →
  dostępna walidacja dokumentacji, bez autofix, a build uruchamia się osobno.
- Zachowaj backup i częściowy staging lint-staged. Nie dodawaj pełnych testów
  do pre-commit ani commit-msg jako nieuzgodnionej zmiany mechanizmu.

Nie zmieniono logiki format-vue-styles: domyślnie src/**/*.vue, opcjonalnie konkretne
ścieżki, pomija style src i inne lang, --write poprawia, bez flag tylko sprawdza.
Zasady i hooki wymagają próby na repo tymczasowym przed wdrożeniem u odbiorcy.
