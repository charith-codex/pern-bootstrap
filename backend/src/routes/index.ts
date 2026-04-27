import { Router } from 'express'
import usersRouter from '@/modules/users/users.routes'
import adminRouter from '@/modules/admin/admin.routes'

export const apiRouter = Router()

// Health check endpoint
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
// Add more module routers here:
// apiRouter.use('/posts', postsRouter)
