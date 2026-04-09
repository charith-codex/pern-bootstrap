import { createAuthClient } from 'better-auth/react'
import { env } from '@/config/env'

export const authClient = createAuthClient({
  baseURL: env.authBaseUrl,
})

export const { useSession, signIn, signUp, signOut } = authClient
