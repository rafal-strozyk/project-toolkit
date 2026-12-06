import type { AxiosRequestConfig } from 'axios'
import { getCatalog } from './generated/client'
import { GetCatalogResponse } from './generated/validators'

export async function fetchCatalog(options?: AxiosRequestConfig) {
  const payload: unknown = await getCatalog(options)

  return GetCatalogResponse.parse(payload)
}
