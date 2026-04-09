import { Outlet } from 'react-router-dom'

export function AuthLayout() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-muted/40 p-4">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <h1 className="text-2xl font-bold tracking-tight">PERN App</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Production-ready PERN stack boilerplate
          </p>
        </div>
        <Outlet />
      </div>
    </div>
  )
}
