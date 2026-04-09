# Backend Bootstrap — Express + TypeScript (Reusable Template)

## Goal

Build a **production-ready, reusable backend bootstrap** in `backend/` using Express 5 + TypeScript with **bun** as the package manager. All libraries pinned to **latest 2026 versions**.

---

## Tech Stack — Latest Versions (April 2026)

| Layer        | Library                        | Version      | Purpose                                            |
| ------------ | ------------------------------ | ------------ | -------------------------------------------------- |
| Runtime      | Bun                            | latest       | JS runtime + package manager                       |
| Framework    | Express                        | **5.x**      | HTTP server (native async error support)           |
| Language     | TypeScript                     | **5.x**      | Type safety, strict mode                           |
| Auth         | better-auth                    | **1.6.0**    | Session/JWT auth engine                            |
| JWT          | jsonwebtoken                   | **9.x**      | RSA asymmetric token signing & verification        |
| Validation   | Zod                            | **4.3.6**    | Schema validation, request parsing, OpenAPI types  |
| ORM          | drizzle-orm                    | **0.45.2**   | Type-safe SQL queries                              |
| DB Driver    | postgres                       | latest       | PostgreSQL connection (used by Drizzle)            |
| Migrations   | drizzle-kit                    | **0.31.x**   | Schema generation & migration management           |
| API Docs     | swagger-ui-express             | latest       | Serve Swagger UI at `/api-docs`                    |
| API Spec     | zod-openapi / swagger-jsdoc   | latest       | Generate OpenAPI spec from Zod schemas             |
| Dev Server   | tsx                            | latest       | Zero-config TS runner (replaces ts-node)           |
| Env          | dotenv                         | latest       | Environment variable loading                       |
| Security     | helmet, cors                   | latest       | HTTP security headers + CORS                       |
| Logging      | pino + pino-pretty             | latest       | Structured JSON logging                            |
| Linting      | ESLint + Prettier              | latest       | Code quality                                       |

---

## 2026 Best Practices Applied

- **Express 5**: Native async/await error propagation — no need for `express-async-errors` wrapper
- **Zod v4**: New top-level format helpers (`z.email()`, `z.uuid()`), unified error params, `.toJSONSchema()` for OpenAPI spec generation
- **Drizzle ORM**: `generatedAlwaysAsIdentity()` for PKs, domain-organized schema files, explicit migrations (`generate` → `migrate`)
- **better-auth**: `toNodeHandler()` bridge for Express, Drizzle adapter, `BETTER_AUTH_SECRET` in env
- **RSA asymmetric JWT**: 2048-bit+ keys, `algorithms: ['RS256']` enforced, `kid` in header, short-lived access tokens
- **tsx** instead of `ts-node` for development — faster and zero-config
- **Layered architecture**: `Route → Controller → Service → DB` separation
- **Centralized error handling**: single Express error middleware + typed `AppError` class
- **Structured logging**: Pino for production-grade JSON logs
- **Schema-first OpenAPI**: Zod schemas → OpenAPI spec (single source of truth)

---

## Folder Structure

```
backend/
├── package.json
├── tsconfig.json
├── drizzle.config.ts                # Drizzle Kit config
├── .env.example                     # Environment template
├── .env
├── keys/
│   ├── private.pem                  # RSA private key (gitignored)
│   └── public.pem                   # RSA public key
├── drizzle/                         # Generated migration files
└── src/
    ├── index.ts                     # Entry point — starts server
    ├── app.ts                       # Express app factory (no listen)
    │
    ├── config/
    │   ├── env.ts                   # Type-safe env vars (validated with Zod)
    │   ├── db.ts                    # Drizzle DB instance
    │   └── auth.ts                  # better-auth instance
    │
    ├── db/
    │   └── schema/
    │       ├── index.ts             # Re-exports all schemas
    │       ├── auth.schema.ts       # better-auth generated tables
    │       └── users.schema.ts      # App user profile table
    │
    ├── lib/
    │   ├── jwt.ts                   # JWT sign/verify with RSA keys
    │   ├── logger.ts                # Pino logger instance
    │   └── swagger.ts               # OpenAPI spec builder from Zod schemas
    │
    ├── middleware/
    │   ├── auth.middleware.ts       # JWT verification middleware
    │   ├── validate.middleware.ts   # Zod request validation middleware
    │   ├── error.middleware.ts      # Centralized error handler
    │   └── not-found.middleware.ts  # 404 handler
    │
    ├── modules/
    │   └── users/
    │       ├── users.routes.ts      # Express router
    │       ├── users.controller.ts  # Handle req/res, call service
    │       ├── users.service.ts     # Business logic, DB queries
    │       ├── users.schema.ts      # Zod schemas for this module
    │       └── users.types.ts       # TypeScript types
    │
    ├── routes/
    │   └── index.ts                 # Mount all module routers
    │
    └── types/
        └── index.ts                 # Shared types: ApiResponse<T>, etc.
```

---

## Implementation Steps

### Phase 1 — Init & Install

```bash
# Inside backend/
bun init -y

# Runtime deps
bun add express better-auth drizzle-orm postgres jsonwebtoken zod \
        swagger-ui-express helmet cors dotenv pino pino-pretty

# Dev deps
bun add -d typescript tsx drizzle-kit \
        @types/express @types/node @types/jsonwebtoken @types/cors \
        @types/swagger-ui-express eslint prettier
```

---

### Phase 2 — TypeScript Config

#### `tsconfig.json`
```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "NodeNext",
    "moduleResolution": "NodeNext",
    "lib": ["ES2022"],
    "outDir": "./dist",
    "rootDir": "./src",
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "noImplicitOverride": true,
    "exactOptionalPropertyTypes": true,
    "paths": {
      "@/*": ["./src/*"]
    },
    "esModuleInterop": true,
    "skipLibCheck": true
  },
  "include": ["src", "drizzle.config.ts"],
  "exclude": ["node_modules", "dist"]
}
```

#### `package.json` scripts
```json
{
  "scripts": {
    "dev": "tsx watch src/index.ts",
    "build": "tsc --noEmit && bun build src/index.ts --outdir dist --target bun",
    "start": "node dist/index.js",
    "db:generate": "drizzle-kit generate",
    "db:migrate": "drizzle-kit migrate",
    "db:push": "drizzle-kit push",
    "db:studio": "drizzle-kit studio",
    "generate:keys": "node -e \"require('crypto').generateKeyPairSync('rsa',{modulusLength:2048,publicKeyEncoding:{type:'pkcs1',format:'pem'},privateKeyEncoding:{type:'pkcs1',format:'pem'}})\" ",
    "lint": "eslint src --ext .ts"
  }
}
```

---

### Phase 3 — Environment & Config

#### `.env.example`
```env
# Server
NODE_ENV=development
PORT=3000

# Database
DATABASE_URL=postgresql://user:password@localhost:5432/dbname

# better-auth
BETTER_AUTH_SECRET=your-super-secret-min-32-chars
BETTER_AUTH_URL=http://localhost:3000

# JWT RSA Keys (multiline — use \n or file paths)
JWT_PRIVATE_KEY_PATH=./keys/private.pem
JWT_PUBLIC_KEY_PATH=./keys/public.pem
JWT_ACCESS_EXPIRY=15m
JWT_REFRESH_EXPIRY=7d

# CORS
CORS_ORIGIN=http://localhost:5173

# Logging
LOG_LEVEL=info
```

#### `src/config/env.ts` — Zod-validated env
```ts
import { z } from 'zod'
import 'dotenv/config'

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.coerce.number().default(3000),
  DATABASE_URL: z.string().min(1),
  BETTER_AUTH_SECRET: z.string().min(32),
  BETTER_AUTH_URL: z.string().url(),
  JWT_PRIVATE_KEY_PATH: z.string(),
  JWT_PUBLIC_KEY_PATH: z.string(),
  JWT_ACCESS_EXPIRY: z.string().default('15m'),
  JWT_REFRESH_EXPIRY: z.string().default('7d'),
  CORS_ORIGIN: z.string().url(),
  LOG_LEVEL: z.enum(['trace', 'debug', 'info', 'warn', 'error']).default('info'),
})

export const env = envSchema.parse(process.env)
```

---

### Phase 4 — Database (Drizzle + PostgreSQL)

#### `drizzle.config.ts`
```ts
import { defineConfig } from 'drizzle-kit'
import { env } from './src/config/env'

export default defineConfig({
  dialect: 'postgresql',
  schema: './src/db/schema/index.ts',
  out: './drizzle',
  dbCredentials: { url: env.DATABASE_URL },
})
```

#### `src/config/db.ts`
```ts
import { drizzle } from 'drizzle-orm/postgres-js'
import postgres from 'postgres'
import { env } from './env'
import * as schema from '@/db/schema'

const client = postgres(env.DATABASE_URL)
export const db = drizzle(client, { schema })
```

#### `src/db/schema/users.schema.ts`
```ts
import { pgTable, text, timestamp } from 'drizzle-orm/pg-core'

export const userProfiles = pgTable('user_profiles', {
  id: text('id').primaryKey(),                               // FK to better-auth user
  displayName: text('display_name'),
  avatarUrl: text('avatar_url'),
  createdAt: timestamp('created_at', { withTimezone: true, precision: 3 })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true, precision: 3 })
    .notNull()
    .defaultNow(),
})
```

**Drizzle best practices:**
- Use `generatedAlwaysAsIdentity()` for integer PKs
- Use `withTimezone: true, precision: 3` for all timestamps
- Generate schema for better-auth via `bunx @better-auth/cli generate`
- Always use `bun run db:generate` then `bun run db:migrate` — never `db:push` in production

---

### Phase 5 — Auth (better-auth + RSA JWT)

#### `src/config/auth.ts` — better-auth server instance
```ts
import { betterAuth } from 'better-auth'
import { drizzleAdapter } from 'better-auth/adapters/drizzle'
import { db } from './db'
import { env } from './env'

export const auth = betterAuth({
  database: drizzleAdapter(db, { provider: 'pg' }),
  secret: env.BETTER_AUTH_SECRET,
  baseURL: env.BETTER_AUTH_URL,
  emailAndPassword: { enabled: true },
  session: {
    cookieCache: { enabled: true, maxAge: 5 * 60 }, // 5 min cache
  },
})
```

#### `src/lib/jwt.ts` — RSA asymmetric JWT
```ts
import jwt from 'jsonwebtoken'
import fs from 'fs'
import { env } from '@/config/env'

const privateKey = fs.readFileSync(env.JWT_PRIVATE_KEY_PATH, 'utf8')
const publicKey  = fs.readFileSync(env.JWT_PUBLIC_KEY_PATH,  'utf8')

export interface JwtPayload {
  sub: string   // user id
  email: string
  iat?: number
  exp?: number
}

export function signAccessToken(payload: Omit<JwtPayload, 'iat' | 'exp'>): string {
  return jwt.sign(payload, privateKey, {
    algorithm: 'RS256',
    expiresIn: env.JWT_ACCESS_EXPIRY,
    issuer: env.BETTER_AUTH_URL,
    keyid: 'v1',              // kid — supports key rotation
  })
}

export function verifyAccessToken(token: string): JwtPayload {
  return jwt.verify(token, publicKey, {
    algorithms: ['RS256'],    // enforce — prevents algorithm confusion attacks
    issuer: env.BETTER_AUTH_URL,
  }) as JwtPayload
}
```

---

### Phase 6 — Middleware

#### `src/middleware/auth.middleware.ts`
```ts
import { Request, Response, NextFunction } from 'express'
import { verifyAccessToken } from '@/lib/jwt'
import { AppError } from './error.middleware'

declare global {
  namespace Express {
    interface Request { user: { id: string; email: string } }
  }
}

export function authenticate(req: Request, _res: Response, next: NextFunction) {
  const token = req.headers.authorization?.split(' ')[1]
  if (!token) throw new AppError(401, 'Missing authorization token')

  try {
    const payload = verifyAccessToken(token)
    req.user = { id: payload.sub, email: payload.email }
    next()
  } catch {
    throw new AppError(401, 'Invalid or expired token')
  }
}
```

#### `src/middleware/validate.middleware.ts` — Zod v4
```ts
import { Request, Response, NextFunction } from 'express'
import { z, ZodSchema } from 'zod'

interface ValidateSchemas {
  body?: ZodSchema
  query?: ZodSchema
  params?: ZodSchema
}

export function validate(schemas: ValidateSchemas) {
  return (req: Request, res: Response, next: NextFunction) => {
    const result = z.object({
      ...(schemas.body   && { body:   schemas.body }),
      ...(schemas.query  && { query:  schemas.query }),
      ...(schemas.params && { params: schemas.params }),
    }).safeParse({
      body:   req.body,
      query:  req.query,
      params: req.params,
    })

    if (!result.success) {
      res.status(422).json({
        success: false,
        message: 'Validation failed',
        errors: result.error.flatten(),
      })
      return
    }

    if (schemas.body)   req.body   = result.data.body
    if (schemas.query)  req.query  = result.data.query  as typeof req.query
    if (schemas.params) req.params = result.data.params as typeof req.params

    next()
  }
}
```

#### `src/middleware/error.middleware.ts`
```ts
import { Request, Response, NextFunction } from 'express'
import { logger } from '@/lib/logger'

export class AppError extends Error {
  constructor(public statusCode: number, message: string) {
    super(message)
    this.name = 'AppError'
  }
}

export function errorHandler(
  err: Error,
  req: Request,
  res: Response,
  _next: NextFunction
) {
  const status  = err instanceof AppError ? err.statusCode : 500
  const message = err instanceof AppError ? err.message    : 'Internal server error'

  if (status >= 500) {
    logger.error({ err, path: req.path, method: req.method }, 'Unhandled error')
  }

  res.status(status).json({ success: false, message })
}
```

#### `src/middleware/not-found.middleware.ts`
```ts
import { Request, Response } from 'express'

export function notFound(req: Request, res: Response) {
  res.status(404).json({ success: false, message: `Route ${req.method} ${req.path} not found` })
}
```

---

### Phase 7 — Logging

#### `src/lib/logger.ts`
```ts
import pino from 'pino'
import { env } from '@/config/env'

export const logger = pino({
  level: env.LOG_LEVEL,
  transport: env.NODE_ENV === 'development'
    ? { target: 'pino-pretty', options: { colorize: true } }
    : undefined,
})
```

---

### Phase 8 — OpenAPI / Swagger

**Approach: Zod schemas → OpenAPI spec (single source of truth)**

#### `src/lib/swagger.ts`
```ts
import swaggerUi from 'swagger-ui-express'
import { Express } from 'express'

// Hand-authored or generated from Zod schemas via `.toJSONSchema()`
// Each module contributes its own path definitions
export const openApiSpec = {
  openapi: '3.0.3',
  info: {
    title: 'Backend API',
    version: '1.0.0',
    description: 'Auto-generated API documentation',
  },
  servers: [{ url: '/api' }],
  components: {
    securitySchemes: {
      bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
    },
  },
  paths: {
    // Module paths merged here
  },
}

export function setupSwagger(app: Express) {
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(openApiSpec))
}
```

> **Pattern**: Each module's `*.schema.ts` uses `z.toJSONSchema()` (Zod v4) to generate its OpenAPI path object, which is merged into `openApiSpec.paths` at startup.

---

### Phase 9 — Module Pattern (Users example)

#### `src/modules/users/users.schema.ts` — Zod v4
```ts
import { z } from 'zod'

export const getUserParamsSchema = z.object({
  id: z.string().uuid(),
})

export const updateUserBodySchema = z.object({
  displayName: z.string().min(1).max(100).optional(),
  avatarUrl: z.string().url().optional(),
})

export type GetUserParams = z.infer<typeof getUserParamsSchema>
export type UpdateUserBody = z.infer<typeof updateUserBodySchema>
```

#### `src/modules/users/users.service.ts`
```ts
import { db } from '@/config/db'
import { userProfiles } from '@/db/schema'
import { eq } from 'drizzle-orm'
import type { UpdateUserBody } from './users.schema'
import { AppError } from '@/middleware/error.middleware'

export async function getUserById(id: string) {
  const [user] = await db.select().from(userProfiles).where(eq(userProfiles.id, id))
  if (!user) throw new AppError(404, 'User not found')
  return user
}

export async function updateUser(id: string, data: UpdateUserBody) {
  const [updated] = await db
    .update(userProfiles)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(userProfiles.id, id))
    .returning()
  if (!updated) throw new AppError(404, 'User not found')
  return updated
}
```

#### `src/modules/users/users.controller.ts`
```ts
import { Request, Response } from 'express'
import * as usersService from './users.service'

export async function getMe(req: Request, res: Response) {
  const user = await usersService.getUserById(req.user.id)
  res.json({ success: true, data: user })
}

export async function updateMe(req: Request, res: Response) {
  const user = await usersService.updateUser(req.user.id, req.body)
  res.json({ success: true, data: user })
}
```

#### `src/modules/users/users.routes.ts`
```ts
import { Router } from 'express'
import { authenticate } from '@/middleware/auth.middleware'
import { validate } from '@/middleware/validate.middleware'
import { updateUserBodySchema } from './users.schema'
import * as usersController from './users.controller'

const router = Router()

router.get('/me',  authenticate, usersController.getMe)
router.patch('/me', authenticate, validate({ body: updateUserBodySchema }), usersController.updateMe)

export default router
```

---

### Phase 10 — App & Server Entry

#### `src/app.ts`
```ts
import express from 'express'
import helmet from 'helmet'
import cors from 'cors'
import { toNodeHandler } from 'better-auth/node'
import { auth } from '@/config/auth'
import { env } from '@/config/env'
import { setupSwagger } from '@/lib/swagger'
import { apiRouter } from '@/routes'
import { errorHandler } from '@/middleware/error.middleware'
import { notFound }    from '@/middleware/not-found.middleware'

export function createApp() {
  const app = express()

  // Security
  app.use(helmet())
  app.use(cors({ origin: env.CORS_ORIGIN, credentials: true }))

  // Body parsing
  app.use(express.json())
  app.use(express.urlencoded({ extended: true }))

  // better-auth routes (mount BEFORE express.json parses body)
  app.all('/api/auth/*', toNodeHandler(auth))

  // API routes
  app.use('/api', apiRouter)

  // Swagger UI
  setupSwagger(app)

  // Error handlers (must be last)
  app.use(notFound)
  app.use(errorHandler)

  return app
}
```

#### `src/index.ts`
```ts
import { createApp } from './app'
import { env } from './config/env'
import { logger } from './lib/logger'

const app = createApp()

app.listen(env.PORT, () => {
  logger.info(`Server running on http://localhost:${env.PORT}`)
  logger.info(`API docs at   http://localhost:${env.PORT}/api-docs`)
  logger.info(`Environment:  ${env.NODE_ENV}`)
})
```

#### `src/routes/index.ts`
```ts
import { Router } from 'express'
import usersRouter from '@/modules/users/users.routes'

export const apiRouter = Router()

apiRouter.use('/users', usersRouter)
// Add more module routers here:
// apiRouter.use('/posts', postsRouter)
```

---

### Phase 11 — Shared Types

#### `src/types/index.ts`
```ts
export interface ApiResponse<T> {
  success: boolean
  message?: string
  data: T
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
}

export interface PaginationQuery {
  page?: number
  limit?: number
}
```

---

## RSA Key Generation

```bash
# Generate keys (run once, commit public.pem, NEVER commit private.pem)
openssl genrsa -out keys/private.pem 2048
openssl rsa -in keys/private.pem -pubout -out keys/public.pem

# Add to .gitignore:
# keys/private.pem
# .env
```

---

## Database Setup Flow

```bash
# 1. Generate better-auth schema
bunx @better-auth/cli generate

# 2. Generate Drizzle migration
bun run db:generate

# 3. Apply migration to DB
bun run db:migrate

# 4. Inspect DB in browser (optional)
bun run db:studio
```

---

## Route Map

```
GET  /api-docs                   → Swagger UI (public)

POST /api/auth/sign-up           → better-auth (register)
POST /api/auth/sign-in/email     → better-auth (login)
POST /api/auth/sign-out          → better-auth (logout)
GET  /api/auth/session           → better-auth (get session)

GET  /api/users/me               → [protected] get own profile
PATCH /api/users/me              → [protected] update own profile
```

---

## Verification

```bash
cd backend

# Start dev server
bun run dev

# Should show:
# Server running on http://localhost:3000
# API docs at   http://localhost:3000/api-docs

# Build check
bun run build

# Lint
bun run lint
```

**Manual checks:**
- `GET /api-docs` → Swagger UI renders
- `POST /api/auth/sign-up` → creates user
- `POST /api/auth/sign-in/email` → returns session
- `GET /api/users/me` without token → 401
- `GET /api/users/me` with valid token → 200 + user data
- Invalid request body → 422 with Zod error details
- Unknown route → 404 JSON response
- Thrown error → consistent JSON error shape

---

## Security Checklist

- [ ] `keys/private.pem` in `.gitignore`
- [ ] `.env` in `.gitignore`
- [ ] `algorithms: ['RS256']` enforced in `jwt.verify`
- [ ] `BETTER_AUTH_SECRET` ≥ 32 chars
- [ ] `helmet()` applied globally
- [ ] CORS `origin` restricted to frontend URL
- [ ] Short-lived access tokens (15 min)
- [ ] Zod validation on all user-controlled input
- [ ] No `any` in TypeScript (`strict: true`)
- [ ] Errors never leak stack traces to client
