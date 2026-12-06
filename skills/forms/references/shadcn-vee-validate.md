# shadcn-vue + VeeValidate 4 + Zod 3

W tym wariancie UI pochodzi z lokalnych komponentów shadcn-vue, stan formularza
z VeeValidate 4, a reguły z Zod 3. Ścieżki importów ustala projekt.
Nie używaj równolegle niezależnego `v-model` i bindingu VeeValidate dla tego samego
pola. Nazwy pól muszą zgadzać się ze schematem i `initialValues`.

```ts
import { toTypedSchema } from '@vee-validate/zod'
import { useForm, Field as VeeField } from 'vee-validate'
import { z } from 'zod'

const { handleSubmit, isSubmitting, setErrors } = useForm({
  validationSchema: toTypedSchema(z.object({ email: z.string().email('Podaj poprawny e-mail') })),
  initialValues: { email: '' },
})
```

Poniżej jest fragment wnętrza formularza. W komponencie otocz pole elementem
`<form>`, podepnij submit przez `handleSubmit` i dodaj przycisk `type="submit"`.
`VeeField` wiąże pole z formularzem, a `Field` z shadcn-vue odpowiada za układ.
Przekaż `componentField` do `Input`.

```vue
<template>
  <VeeField
    v-slot="{ componentField, errors }"
    name="email"
  >
    <Field :data-invalid="errors.length > 0">
      <FieldLabel for="email">
        E-mail
      </FieldLabel>
      <Input
        id="email"
        type="email"
        autocomplete="email"
        v-bind="componentField"
        :aria-invalid="errors.length > 0"
        :aria-describedby="errors.length ? 'email-error' : undefined"
      />
      <FieldError
        v-if="errors.length"
        id="email-error"
        :errors="errors"
      />
    </Field>
  </VeeField>
</template>
```

`handleSubmit` waliduje przed wywołaniem zapisu; zwracaj/awaituj obietnicę operacji,
aby `isSubmitting` obejmowało cały zapis. Błędy walidacji backendu mapuj przez
`setErrors`, a pozostałe pokaż jako błąd formularza. `initialValues` ustawiaj jawnie.
Jeśli korzystasz z własnych komunikatów schematu, `novalidate` pozwala uniknąć
konkurencyjnych komunikatów walidacji przeglądarki; semantyka typu pola pozostaje.

Checkbox, switch i select mogą mieć inne kontrakty zdarzeń/wartości; sprawdzaj
przykład konkretnego komponentu, zamiast automatycznie kopiować binding Input.
Nie twórz generatora formularzy ani zestawu wrapperów przed pojawieniem się
rzeczywistego powtarzalnego wzorca.

W specu rzeczywistego formularza sprawdź dwa przypadki. Wadliwy e-mail
pokazuje opis błędu i blokuje zapis. Poprawny e-mail uruchamia zapis raz,
a przy jego odrzuceniu formularz zachowuje wpisaną wartość. Sprawdź również
czy błąd pola z serwera zostaje powiązany z właściwym polem, jeśli kontrakt
API przewiduje takie błędy.

Oficjalne źródła:

- https://www.shadcn-vue.com/docs/forms/vee-validate
- https://vee-validate.logaretm.com/v4/guide/composition-api/typed-schema/
- https://vee-validate.logaretm.com/v4/integrations/zod-schema-validation/
- https://v3.zod.dev/
