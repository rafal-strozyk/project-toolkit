// Only trusted plain data objects and standard arrays; see the constants reference.
/**
 * @template T
 * @param {T} value
 * @returns {T} The same value, frozen in place after validation.
 */
export function deepFreeze(value) {
  /** @type {unknown[]} */
  const pending = [value]
  /** @type {WeakSet<object>} */
  const seen = new WeakSet()
  /** @type {object[]} */
  const objects = []

  // Validate the entire graph before freezing any node.
  while (pending.length > 0) {
    const current = pending.pop()
    if (typeof current === 'function') {
      throw new TypeError('deepFreeze accepts data, not functions')
    }
    if (current === null || typeof current !== 'object' || seen.has(current)) {
      continue
    }
    /** @type {unknown} */
    const prototype = Object.getPrototypeOf(current)
    const supported = Array.isArray(current)
      ? prototype === Array.prototype
      : prototype === Object.prototype || prototype === null
    if (!supported) {
      throw new TypeError('deepFreeze accepts plain objects and standard arrays only')
    }
    seen.add(current)
    objects.push(current)
    for (const key of Reflect.ownKeys(current)) {
      const descriptor = Object.getOwnPropertyDescriptor(current, key)
      if (descriptor === undefined || !('value' in descriptor)) {
        throw new TypeError('deepFreeze requires stable data properties without getters or setters')
      }
      /** @type {unknown} */
      const child = descriptor.value
      pending.push(child)
    }
  }

  for (const object of objects.reverse()) {
    Object.freeze(object)
  }
  return value
}
