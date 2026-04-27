import { Navigate } from 'react-router-dom'
import { useAuth, type UserRole } from '@/hooks/use-auth'
import { Loader2 } from 'lucide-react'

interface RoleGuardProps {
  /** Roles that are allowed to see the children */
  roles: UserRole[]
  children: React.ReactNode
  /** What to show when access is denied. Defaults to redirect to /dashboard */
  fallback?: React.ReactNode
}

/**
 * Renders children only when the current user has one of the allowed roles.
 * Shows a loading spinner while session is loading.
 * Renders `fallback` (default: redirect to /dashboard) when role is insufficient.
 */
export function RoleGuard({ roles, children, fallback }: RoleGuardProps) {
  const { role, isLoading } = useAuth()

  if (isLoading) {
    return (
      <div className="flex h-full w-full items-center justify-center py-12">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    )
  }

  if (!role || !roles.includes(role)) {
    return fallback ? <>{fallback}</> : <Navigate to="/dashboard" replace />
  }

  return <>{children}</>
}
