import { Router } from 'express'
import { authenticate } from '@/middleware/auth.middleware'
import { validate } from '@/middleware/validate.middleware'
import { updateUserBodySchema, UserSchema } from './users.schema'
import * as usersController from './users.controller'
import { registry } from '@/lib/openapi-registry'
import { z } from 'zod'

const router = Router()

// ─── OpenAPI Docs ─────────────────────────────────────────────────────────────

registry.registerPath({
  method: 'get',
  path: '/users/me',
  tags: ['Users'],
  summary: 'Get own profile',
  security: [{ cookieAuth: [] }],
  responses: {
    200: {
      description: 'User profile returned',
      content: { 'application/json': { schema: z.object({ success: z.boolean(), data: UserSchema }) } },
    },
    401: { description: 'Unauthorized — no active session' },
  },
})

registry.registerPath({
  method: 'patch',
  path: '/users/me',
  tags: ['Users'],
  summary: 'Update own profile',
  security: [{ cookieAuth: [] }],
  request: { body: { content: { 'application/json': { schema: updateUserBodySchema } } } },
  responses: {
    200: {
      description: 'Profile updated successfully',
      content: { 'application/json': { schema: z.object({ success: z.boolean(), data: UserSchema }) } },
    },
    400: { description: 'Validation failed' },
    401: { description: 'Unauthorized — no active session' },
    404: { description: 'User not found' },
    409: { description: 'Email already in use' },
  },
})

// ─── Routes ───────────────────────────────────────────────────────────────────

router.get('/me', authenticate, usersController.getMe)
router.patch('/me', authenticate, validate({ body: updateUserBodySchema }), usersController.updateMe)

export default router
