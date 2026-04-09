import express from 'express'
import helmet from 'helmet'
import cors from 'cors'
import { toNodeHandler } from 'better-auth/node'
import { auth } from '@/config/auth'
import { env } from '@/config/env'
import { setupSwagger } from '@/lib/swagger'
import { apiRouter } from '@/routes'
import { errorHandler } from '@/middleware/error.middleware'
import { notFound } from '@/middleware/not-found.middleware'

export function createApp() {
  const app = express()

  // Security
  app.use(helmet())
  app.use(cors({ origin: env.CORS_ORIGIN, credentials: true }))

  // better-auth: mount BEFORE body parsers (handles its own body reading)
  // Express 5 uses {*path} instead of * for wildcard catch-all
  app.all('/api/auth/{*path}', toNodeHandler(auth))

  // Body parsing (for non-auth routes)
  app.use(express.json())
  app.use(express.urlencoded({ extended: true }))

  // Root route
  app.get('/', (_req, res) => {
    res.json({ success: true, message: 'PERN API Backend Running', docs: '/api-docs' })
  })

  // API routes
  app.use('/api', apiRouter)

  // Swagger UI
  setupSwagger(app)

  // Error handlers (must be last)
  app.use(notFound)
  app.use(errorHandler)

  return app
}
