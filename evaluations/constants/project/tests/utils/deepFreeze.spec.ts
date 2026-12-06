import { describe, expect, it, vi } from 'vitest'
import { deepFreeze as freezeJS } from '../../../../../skills/code-quality/assets/constants/javascript/deepFreeze.js'
import { deepFreeze as freezeTS } from '../../../../../skills/code-quality/assets/constants/typescript/deepFreeze'

interface CyclicData {
  self?: unknown
  items: unknown[]
}

const implementations: [string, (value: unknown) => unknown][] = [
  ['deepFreeze.js', freezeJS],
  ['deepFreeze.ts', freezeTS],
]

for (const [name, freeze] of implementations) {
  describe(name, () => {
    it('freezes nested objects and arrays in place and preserves shared references', () => {
      const shared = { enabled: true }
      const input = {
        options: shared,
        items: [shared, { enabled: false }],
      }
      expect(freeze(input)).toBe(input)
      expect(input.items[0]).toBe(input.options)
      expect(Object.isFrozen(input)).toBe(true)
      expect(Object.isFrozen(input.items)).toBe(true)
      expect(Object.isFrozen(shared)).toBe(true)
      expect(Object.isFrozen(input.items[1])).toBe(true)
      expect(Reflect.set(shared, 'enabled', false)).toBe(false)
      expect(Reflect.deleteProperty(shared, 'enabled')).toBe(false)
      expect(() => input.items.push({ enabled: true })).toThrow(TypeError)
    })

    it('handles cycles without cloning or looping', () => {
      const input: CyclicData = { items: [] }
      input.self = input
      input.items.push(input)
      expect(freeze(input)).toBe(input)
      expect(input.self).toBe(input)
      expect(input.items[0]).toBe(input)
      expect(Object.isFrozen(input.items)).toBe(true)
    })

    it('traverses children even when the root was already shallow frozen', () => {
      const child = { enabled: true }
      const input = Object.freeze({ child })
      freeze(input)
      expect(Object.isFrozen(child)).toBe(true)
      expect(freeze(input)).toBe(input)
    })

    it('includes symbol and non-enumerable data properties', () => {
      const symbol = Symbol('nested')
      const hidden = { value: 1 }
      const input = { [symbol]: { value: 2 } }
      Object.defineProperty(input, 'hidden', { value: hidden })
      freeze(input)
      expect(Object.isFrozen(hidden)).toBe(true)
      expect(Object.isFrozen(input[symbol])).toBe(true)
    })

    it('supports objects without a prototype', () => {
      const input = {}
      Object.setPrototypeOf(input, null)
      const nested = { value: 1 }
      Object.defineProperty(input, 'nested', { value: nested })
      expect(freeze(input)).toBe(input)
      expect(Object.isFrozen(nested)).toBe(true)
    })

    it.each([null, undefined, true, 'value', 42, Number.NaN, 1n, Symbol('value')])('preserves primitive %s', (input) => {
      expect(freeze(input)).toBe(input)
    })

    it.each([new Map(), new Set(), new Date(), new Uint8Array([1]), /x/, () => 1, new (class Example {})()])('rejects unsupported values before freezing any node: %s', (unsupported) => {
      const child = { value: 1 }
      const input = {
        child,
        unsupported,
      }
      expect(() => freeze(input)).toThrow(TypeError)
      expect(Object.isFrozen(input)).toBe(false)
      expect(Object.isFrozen(child)).toBe(false)
    })

    it('rejects getters and setters without invoking them', () => {
      const get = vi.fn(() => ({ value: 1 }))
      const set = vi.fn()
      const input = Object.defineProperty({}, 'computed', {
        get,
        set,
      })
      expect(() => freeze(input)).toThrow(TypeError)
      expect(get).not.toHaveBeenCalled()
      expect(set).not.toHaveBeenCalled()
      expect(Object.isFrozen(input)).toBe(false)
    })

    it('rejects array subclasses', () => {
      class Items extends Array {}
      expect(() => freeze(new Items())).toThrow(TypeError)
    })
  })
}
