import type { AxiosAdapter } from 'axios'
import { describe, expect, it } from 'vitest'
import { ZodError } from 'zod'
import { fetchCatalog } from '../src/catalog'

function adapterFor(payload: unknown): AxiosAdapter {
  return async (config) => {
    expect(config.baseURL).toBe('https://catalog.example.test')
    expect(config.method).toBe('get')
    expect(config.url).toBe('/catalog')

    return {
      config,
      data: JSON.stringify(payload),
      headers: { 'content-type': 'application/json' },
      status: 200,
      statusText: 'OK',
    }
  }
}

describe('catalog.ts', () => {
  it.each([
    {
      kind: 'remote',
      endpoint: '/entries',
    },
    {
      kind: 'local',
      location: '/cache',
    },
  ])('returns a valid $kind entry', async (entry) => {
    await expect(fetchCatalog({ adapter: adapterFor(entry) })).resolves.toEqual(entry)
  })

  it('rejects a value outside the enum', async () => {
    const adapter = adapterFor({
      kind: 'unknown',
      endpoint: '/entries',
    })

    await expect(fetchCatalog({ adapter })).rejects.toBeInstanceOf(ZodError)
  })

  it('rejects fields from the wrong oneOf branch', async () => {
    const adapter = adapterFor({
      kind: 'remote',
      location: '/cache',
    })

    await expect(fetchCatalog({ adapter })).rejects.toBeInstanceOf(ZodError)
  })
})
