import { QueryClient } from '@tanstack/vue-query'
import { assert, describe, expect, it, vi } from 'vitest'
import { effectScope } from 'vue'
import { ZodError } from 'zod'
import { catalogKey, useCatalogQuery } from '../src/catalog-query'
import { apiClient } from '../src/client'

describe('catalog-query.ts', () => {
  it('keeps the previous data when a refetch returns an invalid status', async () => {
    const valid = [{
      id: '1',
      name: 'Notes',
      status: 'available',
    }]
    const invalid = [{
      ...valid[0],
      status: 'maybe',
    }]
    const responses = [valid, invalid]
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
    const scope = effectScope()
    const previousAdapter = apiClient.defaults.adapter

    apiClient.defaults.adapter = async (config) => {
      expect(config.baseURL).toBe('/api')
      expect(config.url).toBe('/catalog')
      expect(config.signal).toBeInstanceOf(AbortSignal)
      const payload = responses.shift()
      expect(payload).toBeDefined()

      return {
        config,
        status: 200,
        statusText: 'OK',
        headers: { 'content-type': 'application/json' },
        data: JSON.stringify(payload),
      }
    }

    try {
      const query = scope.run(() => useCatalogQuery(client))
      assert(query, 'Expected an active Vue effect scope')

      await vi.waitFor(() => expect(query.isSuccess.value).toBe(true))
      expect(client.getQueryData(catalogKey)).toEqual(valid)

      const refreshed = await query.refetch()
      expect(refreshed.isRefetchError).toBe(true)
      expect(refreshed.error).toBeInstanceOf(ZodError)
      expect(refreshed.data).toEqual(valid)
      expect(client.getQueryData(catalogKey)).toEqual(valid)
      expect(responses).toHaveLength(0)
    }
    finally {
      scope.stop()
      client.clear()
      apiClient.defaults.adapter = previousAdapter
    }
  })
})
