# Frontend Bootstrap — React + TypeScript (Reusable Template)

## Goal

Build a **production-ready, reusable frontend bootstrap** in `frontend/` using Vite + React + TypeScript with **npm** as the package manager. All libraries pinned to **latest 2026 versions**.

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
| Package Mgr  | npm                       | latest       | Package manager & script runner                            |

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

## Implementations

```bash
# Inside frontend/
npm create vite@latest ./ -- --template react-ts

# Runtime deps
npm install react-router-dom better-auth @tanstack/react-query zustand sonner

# Dev deps
npm install -D @tanstack/react-query-devtools tailwindcss @tailwindcss/vite @types/node

# Init ShadCN (follow prompts: TypeScript ✓, CSS variables ✓, Neutral base)
npx shadcn@latest init

# Add components
npx shadcn@latest add button card input label dropdown-menu avatar separator sonner
```
---

```

#### `.env.example`
```env
VITE_API_BASE_URL=http://localhost:9000/api
VITE_AUTH_BASE_URL=http://localhost:9000
```

