import type { AxiosRequestConfig } from 'axios'
import axios from 'axios'

export const apiClient = axios.create({
  baseURL: 'https://catalog.example.test',
  responseType: 'json',
  transitional: { silentJSONParsing: false },
})

export async function request<T>(config: AxiosRequestConfig, options?: AxiosRequestConfig): Promise<T> {
  const response = await apiClient.request<T>({
    ...config,
    ...options,
  })

  return response.data
}
