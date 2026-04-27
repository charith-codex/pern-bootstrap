import { Router } from 'express'
import usersRouter from '@/modules/users/users.routes'
import adminRouter from '@/modules/admin/admin.routes'
import newsRouter from '@/modules/news/news.routes'
import { registry } from '@/lib/openapi-registry'
import { z } from 'zod'

export const apiRouter = Router()

// ─── OpenAPI Docs ─────────────────────────────────────────────────────────────

registry.registerPath({
  method: 'get',
  path: '/health',
  tags: ['System'],
  summary: 'Health check',
  description: 'Returns API status and server uptime',
  responses: {
    200: {
      description: 'API is healthy',
      content: {
        'application/json': {
          schema: z.object({
            success: z.boolean(),
            message: z.string(),
            data: z.object({
              status: z.string().openapi({ example: 'ok' }),
              uptime: z.number().openapi({ example: 123.45 }),
            }),
          }),
        },
      },
    },
  },
})

// ─── Routes ───────────────────────────────────────────────────────────────────

apiRouter.get('/health', (_req, res) => {
  res.json({
    success: true,
    message: 'API is healthy',
    data: {
      status: 'ok',
      uptime: process.uptime(),
    },
  })
})

apiRouter.use('/users', usersRouter)
apiRouter.use('/admin', adminRouter)
apiRouter.use('/news', newsRouter)
// Add more module routers here:
