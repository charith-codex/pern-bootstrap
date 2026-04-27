import { useSession } from '@/lib/auth-client'

export type UserRole = 'customer' | 'seller' | 'manager' | 'admin'

export function useAuth() {
  const { data: session, isPending, error } = useSession()
  const role = ((session?.user as Record<string, unknown>)?.role as UserRole) ?? null
  return {
    user: session?.user ?? null,
    role,
    isAuthenticated: !!session?.user,
    isLoading: isPending,
    error,
  }
}
