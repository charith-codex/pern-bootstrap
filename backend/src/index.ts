import { createApp } from './app'
import { env } from './config/env'
import { logger } from './lib/logger'
import { seedAdminUser } from './lib/seed-admin'
import { sequelize } from './config/db'
import './db/models' // Ensure models are loaded

const app = createApp()

sequelize.sync({ alter: true }).then(() => {
  logger.info('Database synced with Sequelize.')
  
  app.listen(env.PORT, () => {
    logger.info(`Server running on http://localhost:${env.PORT}`)
    logger.info(`API docs at   http://localhost:${env.PORT}/api-docs`)
    logger.info(`Environment:  ${env.NODE_ENV}`)

    // Seed the initial admin user from .env on startup
    seedAdminUser().catch((err) => logger.error('Admin seed failed:', err))
  })
}).catch((err) => {
  console.error('Failed to sync database:', err)
})
