# Próba adopcji profilu jakości Vue

[Projekt próbny](project/) obejmuje pełną
[rekomendowaną podstawę Vue](../../skills/vue/references/project-defaults.md).
Vue 3 używa Composition API i `script setup`. Vite i TypeScript współdzielą
alias `@`, a `vue-tsc` sprawdza kod i test w trybie strict. Tailwind 4 ma
osobny arkusz CSS, a komponent używa scoped SCSS. Vitest z Vue Test Utils
montuje komponent w jsdom i sprawdza oba przejścia stanu widocznego po kliknięciu.

Projekt używa [profilu jakości Vue](../../skills/code-quality/assets/vue-quality/README.md)
z hookami Husky i lint-staged. Wersje zależności określa lockfile projektu.
Instalacja przeszła przy ścisłej polityce pnpm bez dodatkowych zgód na skrypty
zależności i wyjątków od minimalnego wieku publikacji.

## Uruchomienie przykładu

Z korzenia toolkitu uruchom `pnpm check:examples vue-quality`. Komenda tworzy
tymczasowe repozytorium Git, instaluje zależności z lockfile i uruchamia lint,
formatowanie, typowanie, test oraz build.

Aby zweryfikować samodzielny projekt, skopiuj [project/](project/) z ukrytymi
plikami i lockfile poza repozytorium toolkitu. Użyj Node 26.13.1 oraz pnpm 12.18.0:

```sh
git init
pnpm install --frozen-lockfile
pnpm check
pnpm build
```

[Workflow GitHub Actions](project/.github/workflows/ci.yml) uruchamia te same
polecenia pnpm na Ubuntu, gdy projekt znajduje się w korzeniu osobnego
repozytorium.

Pierwszy przebieg na GitHub Actions potwierdził instalację z lockfile, `pnpm check`
i build na Ubuntu w tymczasowym repozytorium próby.

W czystej kopii na macOS z `CI=true` trzy polecenia pnpm z workflow zakończyły
się powodzeniem. Instalacja zachowała sumy SHA-256 lockfile i polityki.
W wynikowym CSS potwierdzono klasę Tailwinda `p-6` oraz regułę SCSS z atrybutem
zakresu komponentu. Użyto Vue 3.5.45, Vite 8.3.8, Tailwinda 4.3.5,
sass-embedded 1.77.8, Vitest 5.1.0, Vue Test Utils 2.5.1 i jsdom 29.1.1.

## Ochrona zmian przy częściowym stagingu

W pierwotnej próbie T05 uruchomiono `git hook run pre-commit` na pliku
TypeScript z częścią zmian w indeksie. Husky uruchomił lint-staged, a ESLint
poprawił fragment w indeksie. Pozostałe zmiany zachowały dokładną treść
w pliku i pozostały poza indeksem. `pnpm check:examples vue-quality`
pomija ten scenariusz.
