import axios, { AxiosError, type AxiosRequestConfig } from 'axios'
import { tokenStorage } from '../utils/token.ts'

export const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || '/api' })

api.interceptors.request.use((config) => {
  const token = tokenStorage.get()
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

export const customInstance = <T>(
  config: AxiosRequestConfig,
  options?: AxiosRequestConfig,
): Promise<T> => api({ ...config, ...options }).then((res) => res.data)

export type ErrorType<E> = AxiosError<E>

api.interceptors.response.use(undefined, error => {
  if (error.response?.status === 401 && error.config?.url?.startsWith('/admin/')) {
    tokenStorage.clear()
    window.location.replace('/admin/login')
  }
  return Promise.reject(error)
})
