import { z } from 'zod'
import { extendZodWithOpenApi } from '@asteasolutions/zod-to-openapi'

extendZodWithOpenApi(z)

export const getUserParamsSchema = z.object({
  id: z.string().openapi({ example: '2xqZcaAbvUrWCjiLx1ijFf81cSuAJlf5' }),
})

export const updateUserBodySchema = z
  .object({
    name: z.string().min(1).max(100).trim().optional().openapi({ example: 'New Name' }),
    email: z.string().email().trim().optional().openapi({ example: 'new@example.com' }),
    image: z.string().url().nullable().optional().openapi({ example: 'https://example.com/avatar.png' }),
  })
  .openapi('UpdateUserBody')

export const UserSchema = z
  .object({
    id: z.string().openapi({ example: '2xqZcaAbvUrWCjiLx1ijFf81cSuAJlf5' }),
    name: z.string().openapi({ example: 'Charith Wickramasinghe' }),
    email: z.string().email().openapi({ example: 'user@example.com' }),
    image: z.string().url().nullable().openapi({ example: null }),
  })
  .openapi('User')

export type GetUserParams = z.infer<typeof getUserParamsSchema>
export type UpdateUserBody = z.infer<typeof updateUserBodySchema>
