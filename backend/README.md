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
| Auth         | better-auth                    | **1.6.0**    | Session-based auth engine (cookie + DB sessions)   |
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
- **better-auth sessions**: Cookie-based sessions stored in DB, validated server-side via `auth.api.getSession()` — no JWT tokens issued
- **tsx** instead of `ts-node` for development — faster and zero-config
- **Layered architecture**: `Route → Controller → Service → DB` separation
- **Centralized error handling**: single Express error middleware + typed `AppError` class
- **Structured logging**: Pino for production-grade JSON logs
- **Schema-first OpenAPI**: Zod schemas → OpenAPI spec (single source of truth)

---

## Current API Routes

### Base & System
- `GET /` — API entry point
- `GET /api-docs` — Swagger UI Documentation
- `GET /api/health` — System health check

### Authentication (`/api/auth`)
- `* /api/auth/*` — Fully managed by `better-auth` (login, register, session management, etc.)

### Users (`/api/users`) — *Requires Authentication*
- `GET /me` — Get own profile
- `PATCH /me` — Update own profile

### Admin (`/api/admin`) — *Requires Authentication & Admin Role*
- `GET /users` — List all users
- `POST /users` — Create a seller or manager role user
- `PATCH /users/:id/role` — Update a user's role
- `DELETE /users/:id` — Delete a user

---

## Swagger & API Documentation

This project uses an automated approach to generate Swagger documentation directly from Zod schemas.

- **Tool used**: `@asteasolutions/zod-to-openapi`
- **How it works**:
  1. We define validation schemas using Zod.
  2. We register routes and their schemas in the OpenAPI registry (e.g., in `src/routes/index.ts`).
  3. `zod-to-openapi` automatically generates the OpenAPI spec.
  4. `swagger-ui-express` serves the interactive UI at `/api-docs`.

This ensures our documentation is always fully synced with our actual runtime validation schemas, avoiding duplicate work and maintaining a single source of truth!

---

## Folder Structure

```
backend/
├── package.json
├── tsconfig.json
├── drizzle.config.ts                # Drizzle Kit config
├── .env.example                     # Environment template
├── .env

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
    
    │   ├── logger.ts                # Pino logger instance
    │   └── swagger.ts               # OpenAPI spec builder from Zod schemas
    │
    ├── middleware/
    │   ├── auth.middleware.ts       # better-auth session verification middleware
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

## Implementation

```bash
# Inside backend/
bun init -y

# Runtime deps
bun add express better-auth drizzle-orm postgres zod \
        swagger-ui-express helmet cors dotenv pino pino-pretty

# Dev deps
bun add -d typescript tsx drizzle-kit \
        @types/express @types/node @types/cors \
        @types/swagger-ui-express eslint prettier
```

---

```
#### `.env.example`
```env
# Server
NODE_ENV=development
PORT=9000

# Database
DATABASE_URL=postgresql://user:password@localhost:5432/dbname

# better-auth
BETTER_AUTH_SECRET=your-super-secret-min-32-chars
BETTER_AUTH_URL=http://localhost:9000

# CORS
CORS_ORIGIN=http://localhost:5173

# Logging
LOG_LEVEL=info
```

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

## Verification

```bash
cd backend

# Start dev server
bun run dev

# Should show:
# Server running on http://localhost:9000
# API docs at   http://localhost:9000/api-docs

# Build check
bun run build

# Lint
bun run lint
```

