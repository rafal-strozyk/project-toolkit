import type { CreateAxiosDefaults, InternalAxiosRequestConfig } from 'axios'
import type { Pinia } from 'pinia'
import axios from 'axios'
import { useRequestsStore } from './requests'

declare module 'axios' {
  interface AxiosRequestConfig {
    call?: string
  }
}

export function createTrackedClient(pinia: Pinia, defaults: CreateAxiosDefaults = {}) {
  const apiClient = axios.create(defaults)
  const requestsStore = useRequestsStore(pinia)
  const active = new WeakMap<InternalAxiosRequestConfig, string>()

  function finish(config: InternalAxiosRequestConfig | undefined) {
    if (!config) {
      return
    }
    const call = active.get(config)
    if (call === undefined) {
      return
    }
    active.delete(config)
    requestsStore.finish(call)
  }

  apiClient.interceptors.request.use((config) => {
    if (typeof config.call === 'string' && config.call !== '') {
      active.set(config, config.call)
      requestsStore.start(config.call)
    }
    return config
  })
  apiClient.interceptors.response.use(
    (response) => {
      finish(response.config)
      return response
    },
    (error: unknown) => {
      if (axios.isAxiosError(error)) {
        finish(error.config)
      }
      return Promise.reject(error)
    },
  )
  return apiClient
}
