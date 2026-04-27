import { Router } from 'express'
import { authenticate } from '@/middleware/auth.middleware'
import { validate } from '@/middleware/validate.middleware'
import { createNewsBodySchema, updateNewsBodySchema, newsParamsSchema, NewsArticleSchema } from './news.schema'
import * as newsController from './news.controller'
import { registry } from '@/lib/openapi-registry'
import { z } from 'zod'

const router = Router()

// ─── OpenAPI Docs ─────────────────────────────────────────────────────────────

registry.registerPath({
  method: 'get',
  path: '/news',
  tags: ['News'],
  summary: 'List all news articles',
  responses: {
    200: {
      description: 'List of articles',
      content: { 'application/json': { schema: z.object({ success: z.boolean(), data: z.array(NewsArticleSchema) }) } },
    },
  },
})

registry.registerPath({
  method: 'get',
  path: '/news/{id}',
  tags: ['News'],
  summary: 'Get a single news article',
  request: { params: newsParamsSchema },
  responses: {
    200: {
      description: 'Article found',
      content: { 'application/json': { schema: z.object({ success: z.boolean(), data: NewsArticleSchema }) } },
    },
    404: { description: 'Not found' },
  },
})

registry.registerPath({
  method: 'post',
  path: '/news',
  tags: ['News'],
  summary: 'Create a news article',
  security: [{ cookieAuth: [] }],
  request: { body: { content: { 'application/json': { schema: createNewsBodySchema } } } },
  responses: {
    201: {
      description: 'Article created',
      content: { 'application/json': { schema: z.object({ success: z.boolean(), data: NewsArticleSchema }) } },
    },
    400: { description: 'Validation failed' },
    401: { description: 'Unauthorized' },
  },
})

registry.registerPath({
  method: 'patch',
  path: '/news/{id}',
  tags: ['News'],
  summary: 'Update a news article',
  security: [{ cookieAuth: [] }],
  request: {
    params: newsParamsSchema,
    body: { content: { 'application/json': { schema: updateNewsBodySchema } } },
  },
  responses: {
    200: {
      description: 'Article updated',
      content: { 'application/json': { schema: z.object({ success: z.boolean(), data: NewsArticleSchema }) } },
    },
    403: { description: 'Forbidden — not the author' },
    404: { description: 'Not found' },
  },
})

registry.registerPath({
  method: 'delete',
  path: '/news/{id}',
  tags: ['News'],
  summary: 'Delete a news article',
  security: [{ cookieAuth: [] }],
  request: { params: newsParamsSchema },
  responses: {
    200: { description: 'Article deleted' },
    403: { description: 'Forbidden — not the author' },
    404: { description: 'Not found' },
  },
})

// ─── Routes ───────────────────────────────────────────────────────────────────

// Public
router.get('/', newsController.getAll)
router.get('/:id', validate({ params: newsParamsSchema }), newsController.getOne)

// Protected (must be logged in)
router.post('/', authenticate, validate({ body: createNewsBodySchema }), newsController.create)
router.patch('/:id', authenticate, validate({ params: newsParamsSchema, body: updateNewsBodySchema }), newsController.update)
router.delete('/:id', authenticate, validate({ params: newsParamsSchema }), newsController.remove)

export default router
