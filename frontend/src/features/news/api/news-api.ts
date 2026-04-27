import { api } from '@/lib/api-client'
import type { ApiResponse } from '@/types'

export interface NewsArticle {
  id: number
  title: string
  content: string
  authorId: string
  createdAt: string
  updatedAt: string
}

export const newsApi = {
  getAll: () => api.get<ApiResponse<NewsArticle[]>>('/news'),
  getOne: (id: number) => api.get<ApiResponse<NewsArticle>>(`/news/${id}`),
  create: (data: { title: string; content: string }) =>
    api.post<ApiResponse<NewsArticle>>('/news', data),
  update: (id: number, data: { title?: string; content?: string }) =>
    api.patch<ApiResponse<NewsArticle>>(`/news/${id}`, data),
  delete: (id: number) => api.delete<ApiResponse<null>>(`/news/${id}`),
}
