import { OpenAPIRegistry } from '@asteasolutions/zod-to-openapi'

/**
 * Global OpenAPI registry.
 * Each route module imports this and calls registry.registerPath(...)
 * to declare its endpoints. swagger.ts collects everything from here.
 */
export const registry = new OpenAPIRegistry()
