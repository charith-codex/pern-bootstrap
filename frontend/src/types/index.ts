export interface ApiResponse<T> {
  data: T
  message: string
  success: boolean
}

export interface User {
  id: string
  name: string
  email: string
  createdAt: string
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
}
