import { createApp } from './app'
import { env } from './config/env'
import { logger } from './lib/logger'
import { seedAdminUser } from './lib/seed-admin'

const app = createApp()

app.listen(env.PORT, () => {
  logger.info(`Server running on http://localhost:${env.PORT}`)
  logger.info(`API docs at   http://localhost:${env.PORT}/api-docs`)
  logger.info(`Environment:  ${env.NODE_ENV}`)

  // Seed the initial admin user from .env on startup
  seedAdminUser().catch((err) => logger.error('Admin seed failed:', err))
})
