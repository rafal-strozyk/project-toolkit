import { z } from 'zod'
import { apiClient } from './client'

const catalogSchema = z.array(z.object({
  id: z.string(),
  name: z.string(),
  status: z.enum(['available', 'sold_out']),
}))

export type Catalog = z.infer<typeof catalogSchema>

export async function fetchCatalog(signal?: AbortSignal): Promise<Catalog> {
  const { data } = await apiClient.get<unknown>('/catalog', { signal })
  return catalogSchema.parse(data)
}
