import { z } from 'zod'
import { extendZodWithOpenApi } from '@asteasolutions/zod-to-openapi'

extendZodWithOpenApi(z)

export const AdminUserSchema = z
  .object({
    id: z.string().openapi({ example: '2xqZcaAbvUrWCjiLx1ijFf81cSuAJlf5' }),
    name: z.string().openapi({ example: 'Jane Doe' }),
    email: z.string().email().openapi({ example: 'jane@example.com' }),
    role: z
      .enum(['customer', 'seller', 'manager', 'admin'])
      .openapi({ example: 'seller' }),
    createdAt: z.string().datetime().openapi({ example: '2024-01-15T10:30:00Z' }),
  })
  .openapi('AdminUser')

export const createUserBodySchema = z
  .object({
    name: z.string().min(1).max(100).trim().openapi({ example: 'Jane Doe' }),
    email: z.string().email().trim().openapi({ example: 'jane@example.com' }),
    password: z.string().min(8).openapi({ example: 'securePass123' }),
    role: z.enum(['seller', 'manager']).openapi({ example: 'seller' }),
  })
  .openapi('CreateUserBody')

export const updateUserRoleBodySchema = z
  .object({
    role: z
      .enum(['customer', 'seller', 'manager', 'admin'])
      .openapi({ example: 'manager' }),
  })
  .openapi('UpdateUserRoleBody')

export const userIdParamsSchema = z.object({
  id: z.string().min(1).openapi({ example: '2xqZcaAbvUrWCjiLx1ijFf81cSuAJlf5' }),
})

export type CreateUserBody = z.infer<typeof createUserBodySchema>
export type UpdateUserRoleBody = z.infer<typeof updateUserRoleBodySchema>
export type UserIdParams = z.infer<typeof userIdParamsSchema>
