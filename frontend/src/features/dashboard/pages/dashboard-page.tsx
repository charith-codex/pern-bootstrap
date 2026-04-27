import { useQuery } from '@tanstack/react-query'
import { useAuth } from '@/hooks/use-auth'
import { useTheme, useSidebar, useAppStore } from '@/stores/use-app-store'
import { api } from '@/lib/api-client'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Moon, Sun, Monitor, PanelLeft } from 'lucide-react'
import type { ApiResponse } from '@/types'

interface HealthResponse {
  status: string
  uptime: number
}

export function DashboardPage() {
  const { user, role } = useAuth()
  const theme = useTheme()
  const { open: sidebarOpen, toggle: toggleSidebar } = useSidebar()
  const setTheme = useAppStore((s) => s.setTheme)

  const { data, isLoading, isError } = useQuery({
    queryKey: ['health'],
    queryFn: () => api.get<ApiResponse<HealthResponse>>('/health'),
  })

  const themeIcons = {
    light: <Sun className="h-4 w-4" />,
    dark: <Moon className="h-4 w-4" />,
    system: <Monitor className="h-4 w-4" />,
  }

  return (
    <div className="container mx-auto max-w-4xl px-4 py-10">
      {/* Welcome header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="mt-1 text-muted-foreground">
          Welcome back, <span className="font-medium text-foreground">{user?.name}</span>
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* User info card */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Session</CardTitle>
            <CardDescription>Currently authenticated user</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Name</span>
              <span className="font-medium">{user?.name}</span>
            </div>
            <Separator />
            <div className="flex justify-between">
              <span className="text-muted-foreground">Email</span>
              <span className="font-medium">{user?.email}</span>
            </div>
            <Separator />
            <div className="flex justify-between">
              <span className="text-muted-foreground">Role</span>
              <Badge variant="outline" className="capitalize text-xs">{role ?? 'customer'}</Badge>
            </div>
            <Separator />
            <div className="flex justify-between">
              <span className="text-muted-foreground">ID</span>
              <span className="font-mono text-xs">{user?.id}</span>
            </div>
          </CardContent>
        </Card>

        {/* API Health card */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">API Health</CardTitle>
            <CardDescription>TanStack Query demo — GET /api/health</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            {isLoading && <p className="text-muted-foreground">Checking API…</p>}
            {isError && <Badge variant="destructive">API unreachable</Badge>}
            {data && (
              <>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Status</span>
                  <Badge variant="secondary" className="bg-green-500/15 text-green-700 dark:text-green-400">
                    {data.data?.status ?? 'ok'}
                  </Badge>
                </div>
                <Separator />
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Uptime</span>
                  <span className="font-medium">{data.data?.uptime?.toFixed(0)}s</span>
                </div>
              </>
            )}
          </CardContent>
        </Card>

        {/* Zustand store card */}
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">Global Store (Zustand)</CardTitle>
            <CardDescription>Persisted theme &amp; sidebar state</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-3">
              {/* Theme toggles */}
              {(['light', 'dark', 'system'] as const).map((t) => (
                <Button
                  key={t}
                  variant={theme === t ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setTheme(t)}
                  className="gap-1.5 capitalize"
                >
                  {themeIcons[t]}
                  {t}
                </Button>
              ))}

              {/* Sidebar toggle */}
              <Button
                variant="outline"
                size="sm"
                onClick={toggleSidebar}
                className="gap-1.5"
              >
                <PanelLeft className="h-4 w-4" />
                Sidebar: {sidebarOpen ? 'open' : 'closed'}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
