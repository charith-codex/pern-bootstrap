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
    { name: 'app-store' },
  ),
)

// Atomic selectors — prevent unnecessary re-renders
export const useTheme = () => useAppStore((s) => s.theme)
export const useSidebar = () =>
  useAppStore(useShallow((s) => ({ open: s.sidebarOpen, toggle: s.toggleSidebar })))
