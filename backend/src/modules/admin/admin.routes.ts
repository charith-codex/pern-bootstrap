import { Router } from 'express'
import { authenticate, requireRole } from '@/middleware/auth.middleware'
import { validate } from '@/middleware/validate.middleware'
import { createUserBodySchema, updateUserRoleBodySchema, userIdParamsSchema } from './admin.schema'
import * as adminController from './admin.controller'

const router = Router()

// All admin routes require authentication AND admin role
router.use(authenticate, requireRole('admin'))

// GET /api/admin/users — list all users
router.get('/users', adminController.getUsers)

// POST /api/admin/users — create seller or manager
router.post(
  '/users',
  validate({ body: createUserBodySchema }),
  adminController.createUser,
)

// PATCH /api/admin/users/:id/role — change user role
router.patch(
  '/users/:id/role',
  validate({ params: userIdParamsSchema, body: updateUserRoleBodySchema }),
  adminController.updateRole,
)

// DELETE /api/admin/users/:id — delete user
router.delete(
  '/users/:id',
  validate({ params: userIdParamsSchema }),
  adminController.deleteUser,
)

export default router
