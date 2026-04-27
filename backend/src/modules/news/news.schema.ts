import { z } from 'zod'
import { extendZodWithOpenApi } from '@asteasolutions/zod-to-openapi'

extendZodWithOpenApi(z)

export const createNewsBodySchema = z
  .object({
    title: z.string().min(3).max(200).trim().openapi({ example: 'Breaking News' }),
    content: z.string().min(10).trim().openapi({ example: 'Full article content goes here...' }),
  })
  .openapi('CreateNewsBody')

export const updateNewsBodySchema = z
  .object({
    title: z.string().min(3).max(200).trim().optional().openapi({ example: 'Updated Title' }),
    content: z.string().min(10).trim().optional().openapi({ example: 'Updated content...' }),
  })
  .openapi('UpdateNewsBody')

export const newsParamsSchema = z.object({
  id: z.coerce.number().int().positive().openapi({ example: 1 }),
})

export const NewsArticleSchema = z
  .object({
    id: z.number().openapi({ example: 1 }),
    title: z.string().openapi({ example: 'Breaking News' }),
    content: z.string().openapi({ example: 'Full article content...' }),
    authorId: z.string().openapi({ example: '2xqZcaAbvUrWCjiLx1ijFf81cSuAJlf5' }),
    createdAt: z.string().datetime().openapi({ example: '2024-01-01T00:00:00.000Z' }),
    updatedAt: z.string().datetime().openapi({ example: '2024-01-01T00:00:00.000Z' }),
  })
  .openapi('NewsArticle')

export type CreateNewsBody = z.infer<typeof createNewsBodySchema>
export type UpdateNewsBody = z.infer<typeof updateNewsBodySchema>
export type NewsParams = z.infer<typeof newsParamsSchema>
