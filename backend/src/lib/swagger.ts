import swaggerUi from 'swagger-ui-express'
import { OpenApiGeneratorV3 } from '@asteasolutions/zod-to-openapi'
import { extendZodWithOpenApi } from '@asteasolutions/zod-to-openapi'
import { z } from 'zod'
import type { Express } from 'express'

// Must be called once before any schema uses .openapi()
extendZodWithOpenApi(z)

// Import registries from all route modules so their registerPath() calls run.
// This is the ONLY place you need to touch when adding a new module.
import '@/routes/index'

import { registry } from '@/lib/openapi-registry'

// Register the cookie-auth security scheme once here
registry.registerComponent('securitySchemes', 'cookieAuth', {
  type: 'apiKey',
  in: 'cookie',
  name: 'better-auth.session_token',
  description: 'Session cookie set automatically after login via /api/auth/sign-in/email',
})

function buildOpenApiSpec() {
  const generator = new OpenApiGeneratorV3(registry.definitions)

  return generator.generateDocument({
    openapi: '3.0.3',
    info: {
      title: 'Backend API',
      version: '1.0.0',
      description: 'PERN Bootstrap API Documentation',
    },
    servers: [{ url: '/api' }],
  })
}

export function setupSwagger(app: Express) {
  // Build spec lazily on first request so all modules have loaded
  let spec: ReturnType<typeof buildOpenApiSpec> | null = null

  app.get('/api-docs.json', (_req, res) => {
    if (!spec) spec = buildOpenApiSpec()
    res.json(spec)
  })

  app.use(
    '/api-docs',
    swaggerUi.serve,
    swaggerUi.setup(undefined, {
      swaggerOptions: { url: '/api-docs.json' },
    }),
  )
}
