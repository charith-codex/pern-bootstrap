import { z } from 'zod'

export const createUserBodySchema = z.object({
  name: z.string().min(1).max(100).trim(),
  email: z.string().email().trim(),
  password: z.string().min(8),
  role: z.enum(['seller', 'manager']),
})

export const updateUserRoleBodySchema = z.object({
  role: z.enum(['customer', 'seller', 'manager', 'admin']),
})

export const userIdParamsSchema = z.object({
  id: z.string().min(1),
})

export type CreateUserBody = z.infer<typeof createUserBodySchema>
export type UpdateUserRoleBody = z.infer<typeof updateUserRoleBodySchema>
export type UserIdParams = z.infer<typeof userIdParamsSchema>
