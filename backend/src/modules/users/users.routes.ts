import { Router } from 'express'
import { authenticate } from '@/middleware/auth.middleware'
import { validate } from '@/middleware/validate.middleware'
import { updateUserBodySchema } from './users.schema'
import * as usersController from './users.controller'

const router = Router()

router.get('/me', authenticate, usersController.getMe)
router.patch('/me', authenticate, validate({ body: updateUserBodySchema }), usersController.updateMe)

export default router
