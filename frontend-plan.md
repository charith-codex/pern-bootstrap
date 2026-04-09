# Frontend Bootstrap — React + TypeScript (Reusable Template)

## Goal

Build a **production-ready, reusable frontend bootstrap** in `frontend/` using Vite + React + TypeScript with **bun** as the package manager. All libraries pinned to **latest 2026 versions**.

---

## Tech Stack — Latest Versions (April 2026)

| Layer        | Library                   | Version      | Purpose                                                    |
| ------------ | ------------------------- | ------------ | ---------------------------------------------------------- |
| Runtime      | React                     | **19.2.5**   | UI library                                                 |
| Build        | Vite                      | **8.x**      | Fast dev server & bundler                                  |
| Styling      | Tailwind CSS              | **v4.2**     | Utility-first CSS (CSS-first config, no tailwind.config.js)|
| UI           | ShadCN UI                 | **latest**   | Copy-paste component library                               |
| Toast        | Sonner (via ShadCN)       | latest       | Toast notifications                                        |
| Routing      | react-router-dom          | **7.14**     | Client-side routing + protected routes                     |
| Auth Client  | better-auth               | **1.6.0**    | Auth hooks, session, sign-in/sign-up/sign-out              |
| Server State | @tanstack/react-query     | **5.97**     | API data fetching, caching, mutations                      |
| Client State | Zustand                   | **5.0.12**   | Lightweight global client state (v5 API)                   |
| HTTP         | Native fetch              | built-in     | Typed fetch wrapper (zero external HTTP deps)              |
| Package Mgr  | Bun                       | latest       | Fast installs & script runner                              |

---

## 2026 Best Practices Applied

- **Tailwind CSS v4**: CSS-first config with `@import "tailwindcss"` — no `tailwind.config.js` needed
- **Zustand v5**: Named imports only (`import { create } from 'zustand'`), `useShallow` for object selectors, `persist` middleware
- **Native fetch**: Custom typed `apiFetch` wrapper — auth header injection, JSON parsing, error handling, zero deps
- **TanStack Query v5**: Object-style API, `queryOptions()` for type-safe reusable query configs, global error handler via Sonner
- **React 19**: Latest concurrent features, `use()` hook, server components ready
- **Vite 8**: Latest build tooling with `@tailwindcss/vite` plugin
- **better-auth 1.6**: `createAuthClient` from `better-auth/react` with exported hooks
- **React Router v7.14**: `createBrowserRouter` with layout routes for auth guards

---

## Folder Structure

```
frontend/
├── index.html
├── vite.config.ts
├── tsconfig.json
├── tsconfig.app.json
├── components.json                  # ShadCN config
├── .env.example                     # Environment template
└── src/
    ├── main.tsx                     # Entry point → createRoot
    ├── App.tsx                      # Root component (providers + router)
    ├── index.css                    # @import "tailwindcss" + global styles
    │
    ├── components/
    │   └── ui/                      # ShadCN auto-generated components
    │
    ├── config/
    │   └── env.ts                   # Type-safe env variable access
    │
    ├── lib/
    │   ├── api-client.ts            # Typed fetch wrapper (baseURL, headers, error handling)
    │   ├── auth-client.ts           # better-auth createAuthClient instance
    │   ├── query-client.ts          # TanStack QueryClient with defaults + global error toast
    │   └── utils.ts                 # ShadCN cn() utility (auto-generated)
    │
    ├── stores/
    │   └── use-app-store.ts         # Zustand v5 global store (theme, sidebar, etc.)
    │
    ├── hooks/
    │   └── use-auth.ts              # Convenience wrapper around better-auth useSession
    │
    ├── features/
    │   ├── auth/
    │   │   ├── components/
    │   │   │   ├── login-form.tsx       # Email+password form → signIn.email()
    │   │   │   ├── register-form.tsx    # Name+email+password form → signUp.email()
    │   │   │   └── user-menu.tsx        # Avatar dropdown + sign-out
    │   │   └── pages/
    │   │       ├── login-page.tsx       # Auth layout + login form
    │   │       └── register-page.tsx    # Auth layout + register form
    │   └── dashboard/
    │       └── pages/
    │           └── dashboard-page.tsx   # Protected page: session info + query demo
    │
    ├── layouts/
    │   ├── root-layout.tsx          # Navbar + <Outlet />
    │   ├── auth-layout.tsx          # Centered card for auth pages
    │   └── protected-layout.tsx     # Session guard → redirect or <Outlet />
    │
    ├── pages/
    │   ├── home-page.tsx            # Public landing page with hero + CTA
    │   └── not-found-page.tsx       # Styled 404
    │
    ├── providers/
    │   └── app-providers.tsx        # Compose: QueryClientProvider + Devtools + Toaster
    │
    ├── routes/
    │   └── router.tsx               # createBrowserRouter — public + protected routes
    │
    └── types/
        └── index.ts                 # Shared TS types: ApiResponse<T>, User, etc.
```

---

## Implementation Steps

### Phase 1 — Scaffold & Install

```bash
# Inside frontend/
bun create vite ./ --template react-ts

# Runtime deps
bun add react-router-dom better-auth @tanstack/react-query zustand sonner

# Dev deps
bun add -d @tanstack/react-query-devtools tailwindcss @tailwindcss/vite @types/node

# Init ShadCN (follow prompts: TypeScript ✓, CSS variables ✓, Neutral base)
bunx shadcn@latest init

# Add components
bunx shadcn@latest add button card input label dropdown-menu avatar separator sonner
```

---

### Phase 2 — Core Config

#### `vite.config.ts`
```ts
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'path'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: { '@': path.resolve(__dirname, './src') },
  },
})
```

#### `tsconfig.app.json` — add paths
```json
{
  "compilerOptions": {
    "baseUrl": ".",
    "paths": { "@/*": ["./src/*"] }
  }
}
```

#### `src/index.css`
```css
@import "tailwindcss";

/* Custom design tokens via @theme */
@theme {
  --color-brand: oklch(0.6 0.2 240);
}
```

#### `.env.example`
```env
VITE_API_BASE_URL=http://localhost:3000/api
VITE_AUTH_BASE_URL=http://localhost:3000
```

#### `src/config/env.ts`
```ts
export const env = {
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL as string,
  authBaseUrl: import.meta.env.VITE_AUTH_BASE_URL as string,
} as const
```

---

### Phase 3 — Lib Layer

#### `src/lib/api-client.ts` — Typed fetch wrapper
```ts
import { env } from '@/config/env'

type RequestOptions = RequestInit & { params?: Record<string, string> }

class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message)
    this.name = 'ApiError'
  }
}

async function apiFetch<T>(endpoint: string, options: RequestOptions = {}): Promise<T> {
  const { params, ...init } = options

  let url = `${env.apiBaseUrl}${endpoint}`
  if (params) url += '?' + new URLSearchParams(params).toString()

  const res = await fetch(url, {
    ...init,
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...init.headers,
    },
  })

  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw new ApiError(res.status, body?.message ?? res.statusText)
  }

  // 204 No Content
  if (res.status === 204) return undefined as T

  return res.json() as Promise<T>
}

export const api = {
  get:    <T>(url: string, opts?: RequestOptions) => apiFetch<T>(url, { ...opts, method: 'GET' }),
  post:   <T>(url: string, body: unknown, opts?: RequestOptions) => apiFetch<T>(url, { ...opts, method: 'POST', body: JSON.stringify(body) }),
  put:    <T>(url: string, body: unknown, opts?: RequestOptions) => apiFetch<T>(url, { ...opts, method: 'PUT', body: JSON.stringify(body) }),
  patch:  <T>(url: string, body: unknown, opts?: RequestOptions) => apiFetch<T>(url, { ...opts, method: 'PATCH', body: JSON.stringify(body) }),
  delete: <T>(url: string, opts?: RequestOptions) => apiFetch<T>(url, { ...opts, method: 'DELETE' }),
}

export { ApiError }
```

#### `src/lib/auth-client.ts`
```ts
import { createAuthClient } from 'better-auth/react'
import { env } from '@/config/env'

export const authClient = createAuthClient({
  baseURL: env.authBaseUrl,
})

export const { useSession, signIn, signUp, signOut } = authClient
```

#### `src/lib/query-client.ts`
```ts
import { QueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { ApiError } from './api-client'

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60,       // 1 min
      gcTime: 1000 * 60 * 5,      // 5 min
      retry: 1,
      refetchOnWindowFocus: false,
    },
    mutations: {
      onError: (error) => {
        const msg = error instanceof ApiError ? error.message : 'Something went wrong'
        toast.error(msg)
      },
    },
  },
})
```

---

### Phase 4 — Zustand v5 Store

#### `src/stores/use-app-store.ts`
```ts
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { useShallow } from 'zustand/react/shallow'

type Theme = 'light' | 'dark' | 'system'

interface AppState {
  theme: Theme
  sidebarOpen: boolean
}

interface AppActions {
  setTheme: (theme: Theme) => void
  toggleSidebar: () => void
  setSidebarOpen: (open: boolean) => void
}

export const useAppStore = create<AppState & AppActions>()(
  persist(
    (set) => ({
      theme: 'system',
      sidebarOpen: true,
      setTheme: (theme) => set({ theme }),
      toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
      setSidebarOpen: (sidebarOpen) => set({ sidebarOpen }),
    }),
    { name: 'app-store' }
  )
)

// Atomic selectors — prevent unnecessary re-renders
export const useTheme = () => useAppStore((s) => s.theme)
export const useSidebar = () =>
  useAppStore(useShallow((s) => ({ open: s.sidebarOpen, toggle: s.toggleSidebar })))
```

---

### Phase 5 — Auth Feature

#### `src/hooks/use-auth.ts`
```ts
import { useSession } from '@/lib/auth-client'

export function useAuth() {
  const { data: session, isPending, error } = useSession()
  return {
    user: session?.user ?? null,
    isAuthenticated: !!session?.user,
    isLoading: isPending,
    error,
  }
}
```

#### `src/features/auth/components/login-form.tsx`
- Email + password fields (ShadCN Input/Label/Button)
- Calls `signIn.email({ email, password })` on submit
- `toast.success` on success, `toast.error` on failure
- Link to `/register`

#### `src/features/auth/components/register-form.tsx`
- Name + email + password fields
- Calls `signUp.email({ name, email, password })` on submit
- `toast.success` on success, `toast.error` on failure
- Link to `/login`

#### `src/features/auth/components/user-menu.tsx`
- ShadCN `DropdownMenu` with user avatar/name
- "Sign Out" action calls `signOut()` + navigates to `/login`

---

### Phase 6 — Layouts & Routing

#### `src/layouts/protected-layout.tsx`
```tsx
import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '@/hooks/use-auth'

export function ProtectedLayout() {
  const { isAuthenticated, isLoading } = useAuth()
  if (isLoading) return <FullPageSpinner />
  if (!isAuthenticated) return <Navigate to="/login" replace />
  return <Outlet />
}
```

#### `src/routes/router.tsx`
```
/                 → RootLayout → HomePage          (public)
/login            → AuthLayout → LoginPage         (public)
/register         → AuthLayout → RegisterPage      (public)
/dashboard        → RootLayout → ProtectedLayout → DashboardPage
*                 → NotFoundPage
```

---

### Phase 7 — Providers & Entry

#### `src/providers/app-providers.tsx`
```tsx
import { QueryClientProvider } from '@tanstack/react-query'
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'
import { Toaster } from '@/components/ui/sonner'
import { queryClient } from '@/lib/query-client'

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <QueryClientProvider client={queryClient}>
      {children}
      <ReactQueryDevtools initialIsOpen={false} />
      <Toaster richColors position="top-right" />
    </QueryClientProvider>
  )
}
```

#### `src/App.tsx`
```tsx
import { RouterProvider } from 'react-router-dom'
import { AppProviders } from '@/providers/app-providers'
import { router } from '@/routes/router'

export default function App() {
  return (
    <AppProviders>
      <RouterProvider router={router} />
    </AppProviders>
  )
}
```

---

### Phase 8 — Dashboard Page (Demo)

`src/features/dashboard/pages/dashboard-page.tsx`
- Shows authenticated user name/email from `useAuth()`
- Demonstrates `useQuery` with `api.get` via TanStack Query
- Shows `useTheme()` and `useSidebar()` from Zustand store

---

### Phase 9 — Shared Types

#### `src/types/index.ts`
```ts
export interface ApiResponse<T> {
  data: T
  message: string
  success: boolean
}

export interface User {
  id: string
  name: string
  email: string
  createdAt: string
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
}
```

---

## Verification

```bash
cd frontend
bun run dev     # Dev server must start cleanly on localhost:5173
bun run build   # Production build must succeed
bun run lint    # Zero lint errors
```

**Manual checks:**
- `/` — home page renders
- `/login` — login form renders
- `/register` — register form renders
- `/dashboard` — redirects to `/login` when not authenticated
- Toaster appears at top-right
- ShadCN theme applied correctly
- TypeScript: zero errors
