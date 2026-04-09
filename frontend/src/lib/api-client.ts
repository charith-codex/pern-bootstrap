import { env } from '@/config/env'

type RequestOptions = RequestInit & { params?: Record<string, string> }

export class ApiError extends Error {
  status: number
  constructor(status: number, message: string) {
    super(message)
    this.status = status
    this.name = 'ApiError'
  }
}

async function apiFetch<T>(endpoint: string, options: RequestOptions = {}): Promise<T> {
  const { params, ...init } = options

  let url = `${env.apiBaseUrl}${endpoint}`
  if (params) url += '?' + new URLSearchParams(params).toString()

  const res = await fetch(url, {
    ...init,
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...init.headers,
    },
  })

  if (!res.ok) {
    const body = await res.json().catch(() => ({})) as { message?: string }
    throw new ApiError(res.status, body?.message ?? res.statusText)
  }

  // 204 No Content
  if (res.status === 204) return undefined as T

  return res.json() as Promise<T>
}

export const api = {
  get: <T>(url: string, opts?: RequestOptions) =>
    apiFetch<T>(url, { ...opts, method: 'GET' }),
  post: <T>(url: string, body: unknown, opts?: RequestOptions) =>
    apiFetch<T>(url, { ...opts, method: 'POST', body: JSON.stringify(body) }),
  put: <T>(url: string, body: unknown, opts?: RequestOptions) =>
    apiFetch<T>(url, { ...opts, method: 'PUT', body: JSON.stringify(body) }),
  patch: <T>(url: string, body: unknown, opts?: RequestOptions) =>
    apiFetch<T>(url, { ...opts, method: 'PATCH', body: JSON.stringify(body) }),
  delete: <T>(url: string, opts?: RequestOptions) =>
    apiFetch<T>(url, { ...opts, method: 'DELETE' }),
}
