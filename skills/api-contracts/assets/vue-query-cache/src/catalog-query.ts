import type { QueryClient } from '@tanstack/vue-query'
import { useQuery } from '@tanstack/vue-query'
import { fetchCatalog } from './catalog'

export const catalogKey = ['catalog'] as const

export function useCatalogQuery(client?: QueryClient) {
  return useQuery({
    queryKey: catalogKey,
    queryFn: ({ signal }) => fetchCatalog(signal),
  }, client)
}
