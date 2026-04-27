import { Router } from 'express'
import { authenticate, requireRole } from '@/middleware/auth.middleware'
import { validate } from '@/middleware/validate.middleware'
import {
  AdminUserSchema,
  createUserBodySchema,
  updateUserRoleBodySchema,
  userIdParamsSchema,
} from './admin.schema'
import * as adminController from './admin.controller'
import { registry } from '@/lib/openapi-registry'
import { z } from 'zod'

const router = Router()

// ─── OpenAPI Docs ─────────────────────────────────────────────────────────────

const adminSecurity = [{ cookieAuth: [] }]
const forbiddenResponse = { description: 'Forbidden — admin role required' }
const unauthorizedResponse = { description: 'Unauthorized — no active session' }
const notFoundResponse = { description: 'User not found' }

registry.registerPath({
  method: 'get',
  path: '/admin/users',
  tags: ['Admin'],
  summary: 'List all users',
  description: 'Returns all users. Requires admin role.',
  security: adminSecurity,
  responses: {
    200: {
      description: 'List of users returned',
      content: {
        'application/json': {
          schema: z.object({ success: z.boolean(), data: z.array(AdminUserSchema) }),
        },
      },
    },
    401: unauthorizedResponse,
    403: forbiddenResponse,
  },
})

registry.registerPath({
  method: 'post',
  path: '/admin/users',
  tags: ['Admin'],
  summary: 'Create a seller or manager',
  description: 'Creates a new user with seller or manager role. Requires admin role.',
  security: adminSecurity,
  request: { body: { content: { 'application/json': { schema: createUserBodySchema } } } },
  responses: {
    201: {
      description: 'User created successfully',
      content: {
        'application/json': {
          schema: z.object({ success: z.boolean(), data: AdminUserSchema }),
        },
      },
    },
    400: { description: 'Validation failed' },
    401: unauthorizedResponse,
    403: forbiddenResponse,
    409: { description: 'Email already in use' },
  },
})

registry.registerPath({
  method: 'patch',
  path: '/admin/users/{id}/role',
  tags: ['Admin'],
  summary: 'Update user role',
  description: 'Changes the role of a user. Requires admin role.',
  security: adminSecurity,
  request: {
    params: userIdParamsSchema,
    body: { content: { 'application/json': { schema: updateUserRoleBodySchema } } },
  },
  responses: {
    200: {
      description: 'Role updated successfully',
      content: {
        'application/json': {
          schema: z.object({ success: z.boolean(), data: AdminUserSchema }),
        },
      },
    },
    400: { description: 'Validation failed' },
    401: unauthorizedResponse,
    403: forbiddenResponse,
    404: notFoundResponse,
  },
})

registry.registerPath({
  method: 'delete',
  path: '/admin/users/{id}',
  tags: ['Admin'],
  summary: 'Delete a user',
  description: 'Permanently deletes a user. Requires admin role.',
  security: adminSecurity,
  request: { params: userIdParamsSchema },
  responses: {
    200: {
      description: 'User deleted successfully',
      content: {
        'application/json': {
          schema: z.object({ success: z.boolean(), message: z.string() }),
        },
      },
    },
    401: unauthorizedResponse,
    403: forbiddenResponse,
    404: notFoundResponse,
  },
})

// ─── Routes ───────────────────────────────────────────────────────────────────

// All admin routes require authentication AND admin role
router.use(authenticate, requireRole('admin'))

router.get('/users', adminController.getUsers)
router.post('/users', validate({ body: createUserBodySchema }), adminController.createUser)
router.patch('/users/:id/role', validate({ params: userIdParamsSchema, body: updateUserRoleBodySchema }), adminController.updateRole)
router.delete('/users/:id', validate({ params: userIdParamsSchema }), adminController.deleteUser)

export default router
