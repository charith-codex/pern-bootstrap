"use client"

import { Link } from "react-router-dom"
import { useAuth } from "@/hooks/use-auth"

import { NavMain } from "@/components/nav-main"
import { NavProjects } from "@/components/nav-projects"
import { NavSecondary } from "@/components/nav-secondary"
import { NavUser } from "@/components/nav-user"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"
import { Badge } from "@/components/ui/badge"
import {
  TerminalSquareIcon, BotIcon, BookOpenIcon, Settings2Icon,
  LifeBuoyIcon, SendIcon, FrameIcon, PieChartIcon, MapIcon,
  TerminalIcon, UsersIcon, LayoutDashboardIcon, NewspaperIcon,
} from "lucide-react"

const roleColors: Record<string, string> = {
  admin: 'bg-red-500/15 text-red-600 dark:text-red-400 border-red-500/30',
  manager: 'bg-blue-500/15 text-blue-600 dark:text-blue-400 border-blue-500/30',
  seller: 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30',
  customer: 'bg-green-500/15 text-green-600 dark:text-green-400 border-green-500/30',
}

const baseNav = [
  {
    title: "Dashboard",
    url: "/dashboard",
    icon: <LayoutDashboardIcon />,
    isActive: true,
    items: [],
  },
  {
    title: "News",
    url: "/news",
    icon: <NewspaperIcon />,
    items: [],
  },
  {
    title: "Playground",
    url: "#",
    icon: <TerminalSquareIcon />,
    items: [
      { title: "History", url: "#" },
      { title: "Starred", url: "#" },
      { title: "Settings", url: "#" },
    ],
  },
  {
    title: "Models",
    url: "#",
    icon: <BotIcon />,
    items: [
      { title: "Genesis", url: "#" },
      { title: "Explorer", url: "#" },
      { title: "Quantum", url: "#" },
    ],
  },
  {
    title: "Documentation",
    url: "#",
    icon: <BookOpenIcon />,
    items: [
      { title: "Introduction", url: "#" },
      { title: "Get Started", url: "#" },
      { title: "Tutorials", url: "#" },
      { title: "Changelog", url: "#" },
    ],
  },
  {
    title: "Settings",
    url: "#",
    icon: <Settings2Icon />,
    items: [
      { title: "General", url: "#" },
      { title: "Team", url: "#" },
      { title: "Billing", url: "#" },
      { title: "Limits", url: "#" },
    ],
  },
]

const adminNav = [
  {
    title: "User Management",
    url: "/admin/users",
    icon: <UsersIcon />,
    items: [],
  },
]

const navSecondary = [
  { title: "Support", url: "#", icon: <LifeBuoyIcon /> },
  { title: "Feedback", url: "#", icon: <SendIcon /> },
]

const projects = [
  { name: "Design Engineering", url: "#", icon: <FrameIcon /> },
  { name: "Sales & Marketing", url: "#", icon: <PieChartIcon /> },
  { name: "Travel", url: "#", icon: <MapIcon /> },
]

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const { user, role } = useAuth()

  const navMain = role === 'admin' ? [...baseNav, ...adminNav] : baseNav

  return (
    <Sidebar variant="inset" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" asChild>
              <Link to="/">
                <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
                  <TerminalIcon className="size-4" />
                </div>
                <div className="grid flex-1 text-left text-sm leading-tight">
                  <span className="truncate font-medium">Acme Inc</span>
                  <span className="truncate text-xs">Enterprise</span>
                </div>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
        {role && (
          <div className="px-2 pb-1">
            <Badge
              variant="outline"
              className={`text-xs capitalize ${roleColors[role] ?? ''}`}
            >
              {role}
            </Badge>
          </div>
        )}
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={navMain} />
        <NavProjects projects={projects} />
        <NavSecondary items={navSecondary} className="mt-auto" />
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={user ? { name: user.name, email: user.email ?? '', avatar: user.image ?? undefined } : null} />
      </SidebarFooter>
    </Sidebar>
  )
}
