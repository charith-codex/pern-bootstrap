export const env = {
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL as string,
  authBaseUrl: import.meta.env.VITE_AUTH_BASE_URL as string,
} as const
