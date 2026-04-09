import { createApp } from './app'
import { env } from './config/env'
import { logger } from './lib/logger'

const app = createApp()

app.listen(env.PORT, () => {
  logger.info(`Server running on http://localhost:${env.PORT}`)
  logger.info(`API docs at   http://localhost:${env.PORT}/api-docs`)
  logger.info(`Environment:  ${env.NODE_ENV}`)
})
