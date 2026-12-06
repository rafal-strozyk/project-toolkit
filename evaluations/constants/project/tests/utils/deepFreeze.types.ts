import { expectTypeOf } from 'vitest'
import { deepFreeze } from '../../../../../skills/code-quality/assets/constants/typescript/deepFreeze'

const frozen = deepFreeze({
  rule: { minimum: 3 },
  days: ['MONDAY', 'TUESDAY'],
})

expectTypeOf(frozen).toEqualTypeOf<{
  readonly rule: { readonly minimum: 3 }
  readonly days: readonly ['MONDAY', 'TUESDAY']
}>()
