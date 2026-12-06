import type { AxiosAdapter, AxiosResponse, CreateAxiosDefaults } from 'axios'
import { AxiosError, CanceledError } from 'axios'
import { createPinia } from 'pinia'
import { describe, expect, it, vi } from 'vitest'
import { computed } from 'vue'
import { createTrackedClient } from '../../../../skills/axios/assets/request-tracking/client'
import { useRequestsStore } from '../../../../skills/axios/assets/request-tracking/requests'

const success: AxiosAdapter = async (config) => ({
  data: { ok: true },
  status: 200,
  statusText: 'OK',
  headers: {},
  config,
})
const jsonDefaults = {
  responseType: 'json',
  transitional: { silentJSONParsing: false },
} satisfies CreateAxiosDefaults

function create(adapter: AxiosAdapter = success, defaults: CreateAxiosDefaults = {}) {
  const pinia = createPinia()
  return {
    client: createTrackedClient(pinia, {
      ...defaults,
      adapter,
    }),
    requestsStore: useRequestsStore(pinia),
  }
}
describe('client.ts', () => {
  it('keeps concurrent operations pending until both finish and returns data', async () => {
    const pending: Array<() => void> = []
    const api = create((config) => new Promise<AxiosResponse>((resolve) => {
      pending.push(() => resolve({
        data: config.url,
        status: 200,
        statusText: 'OK',
        headers: {},
        config,
      }))
    }))
    const busy = computed(() => api.requestsStore.isPending('load'))
    const first = api.client.request({
      url: '/first',
      call: 'load',
    })
    const second = api.client.request({
      url: '/second',
      call: 'load',
    })
    await vi.waitFor(() => expect(pending).toHaveLength(2))
    expect(busy.value).toBe(true)
    pending[0]()
    expect((await first).data).toBe('/first')
    expect(busy.value).toBe(true)
    pending[1]()
    expect((await second).data).toBe('/second')
    expect(busy.value).toBe(false)
    expect(api.requestsStore.pendingCounts.size).toBe(0)
  })
  it.each([undefined, ''])('does not track missing or empty call: %s', async (call) => {
    const api = create()
    const start = vi.spyOn(api.requestsStore, 'start')
    expect((await api.client.get('/items', { call })).data).toEqual({ ok: true })
    expect(start).not.toHaveBeenCalled()
  })
  it('sends the request without tracking a non-string call', async () => {
    const api = create()
    const start = vi.spyOn(api.requestsStore, 'start')
    // @ts-expect-error Simulate an untyped caller passing invalid metadata.
    const response = await api.client.get('/items', { call: 42 })
    expect(response.data).toEqual({ ok: true })
    expect(start).not.toHaveBeenCalled()
  })
  it('passes call to the adapter as config metadata', async () => {
    const api = create(async (config) => {
      expect(config.call).toBe('load')
      expect(config.params).toBeUndefined()
      expect(config.data).toBeUndefined()
      expect(JSON.stringify(config.headers)).not.toContain('load')
      return success(config)
    })
    await api.client.request({
      url: '/items',
      call: 'load',
    })
    expect(api.requestsStore.isPending('load')).toBe(false)
  })
  it.each(['ERR_NETWORK', 'ETIMEDOUT', 'ERR_BAD_RESPONSE'])('cleans up an Axios failure: %s', async (code) => {
    const api = create(async (config) => {
      throw new AxiosError('expected', code, config)
    })
    await expect(api.client.request({
      url: '/items',
      call: 'load',
    })).rejects.toMatchObject({ code })
    expect(api.requestsStore.pendingCounts.size).toBe(0)
  })
  it('cleans up an already cancelled operation', async () => {
    const api = create()
    const controller = new AbortController()
    controller.abort()
    await expect(api.client.request({
      url: '/items',
      call: 'load',
      signal: controller.signal,
    })).rejects.toMatchObject({ code: 'ERR_CANCELED' })
    expect(api.requestsStore.pendingCounts.size).toBe(0)
  })
  it('clears pending state when an in-flight request is cancelled', async () => {
    const controller = new AbortController()
    const adapter = vi.fn<AxiosAdapter>((config) => new Promise((_resolve, reject) => {
      controller.signal.addEventListener('abort', () => {
        reject(new CanceledError('cancelled in flight', config))
      }, { once: true })
    }))
    const api = create(adapter)
    const request = api.client.get('/items', {
      call: 'load',
      signal: controller.signal,
    })

    await vi.waitFor(() => expect(adapter).toHaveBeenCalledOnce())
    expect(api.requestsStore.pendingCounts.get('load')).toBe(1)

    const cancelled = expect(request).rejects.toMatchObject({ code: 'ERR_CANCELED' })
    controller.abort()
    await cancelled
    expect(api.requestsStore.isPending('load')).toBe(false)
    expect(api.requestsStore.pendingCounts.size).toBe(0)
  })
  it('rejects malformed JSON using instance defaults and clears pending state', async () => {
    const api = create(async (config) => ({
      data: '{invalid',
      status: 200,
      statusText: 'OK',
      headers: {},
      config,
    }), jsonDefaults)

    await expect(api.client.get('/items', { call: 'load' }))
      .rejects
      .toMatchObject({ code: 'ERR_BAD_RESPONSE' })

    expect(api.requestsStore.isPending('load')).toBe(false)
  })
  it('accepts an empty 204 using the same defaults and clears pending state', async () => {
    const api = create(async (config) => ({
      data: '',
      status: 204,
      statusText: 'No Content',
      headers: {},
      config,
    }), jsonDefaults)

    const response = await api.client.get('/items', { call: 'load' })

    expect(response.status).toBe(204)
    expect(api.requestsStore.isPending('load')).toBe(false)
  })
  it('does not start counting if a later registered request interceptor throws', async () => {
    const api = create()
    const start = vi.spyOn(api.requestsStore, 'start')
    api.client.interceptors.request.use(() => {
      throw new Error('interceptor broke')
    })
    await expect(api.client.request({
      url: '/items',
      call: 'load',
    })).rejects.toThrow('interceptor broke')
    expect(start).not.toHaveBeenCalled()
    expect(api.requestsStore.pendingCounts.size).toBe(0)
  })
  it('supports standard post and preserves the Axios response contract', async () => {
    const api = create(async (config) => {
      expect(JSON.parse(config.data)).toEqual({ name: 'Example' })
      return success(config)
    })
    const response = await api.client.post('/items', { name: 'Example' }, { call: 'save' })
    expect(response.status).toBe(200)
    expect(response.data).toEqual({ ok: true })
    expect(api.requestsStore.isPending('save')).toBe(false)
  })
  it('cleans up before a later registered response interceptor throws', async () => {
    const api = create()
    api.client.interceptors.response.use(() => {
      throw new Error('response broke')
    })
    await expect(api.client.get('/items', { call: 'load' })).rejects.toThrow('response broke')
    expect(api.requestsStore.pendingCounts.size).toBe(0)
  })
  it('isolates counters of different application instances', async () => {
    let finish: (() => void) | undefined
    const first = create((config) => new Promise<AxiosResponse>((resolve) => {
      finish = () => resolve({
        data: {},
        status: 200,
        statusText: 'OK',
        headers: {},
        config,
      })
    }))
    const second = create()
    const request = first.client.request({
      url: '/items',
      call: 'load',
    })
    await vi.waitFor(() => expect(finish).toBeTypeOf('function'))
    expect(first.requestsStore.isPending('load')).toBe(true)
    expect(second.requestsStore.isPending('load')).toBe(false)
    finish?.()
    await request
  })
})
