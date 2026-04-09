## frontend
---
bun create vite .

bun add react-router-dom better-auth @tanstack/react-query zustand sonner

bun add -d @tanstack/react-query-devtools tailwindcss @tailwindcss/vite @types/node

bunx --bun shadcn@latest init

bunx --bun shadcn@latest add button card input label dropdown-menu avatar separator sonner


## backend
---
bun init -y

bun add express better-auth drizzle-orm postgres jsonwebtoken zod swagger-ui-express helmet cors dotenv pino pino-pretty

bun add -d typescript tsx drizzle-kit @types/express @types/node @types/jsonwebtoken @types/cors @types/swagger-ui-express eslint prettier

bunx tsc --init

mkdir keys
openssl genrsa -out keys/private.pem 2048
openssl rsa -in keys/private.pem -pubout -out keys/public.pem

bunx @better-auth/cli generate
bun run db:generate
bun run db:migrate

