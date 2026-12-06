import { expectTypeOf } from 'vitest'
import { HTTP_STATUS } from '../../../../../skills/code-quality/assets/constants/typescript/httpStatus'

expectTypeOf(HTTP_STATUS.BAD_REQUEST).toEqualTypeOf<400>()
expectTypeOf(HTTP_STATUS).toEqualTypeOf<Readonly<typeof HTTP_STATUS>>()
