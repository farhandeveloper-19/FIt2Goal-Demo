'use client'

import {
  LayoutDashboard,
  Users,
  Dumbbell,
  CreditCard,
  ShoppingBag,
  Settings,
  UserCircle,
  Calendar,
  ChevronDown,
  Building
} from 'lucide-react'
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubItem,
  SidebarMenuSubButton,
} from "@/components/ui/sidebar"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { hasPageAccess } from '@/lib/pageAccess'

// Menu items.
const items = [
  {
    title: "Beranda",
    url: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    title: "Langganan",
    icon: Users,
    items: [
      {
        title: "Member",
        url: "/members",
      },
      {
        title: "Langganan Member",
        url: "/subscriptions",
      },
      {
        title: "Paket Langganan",
        url: "/plans",
      },
    ],
  },
  {
    title: "Pengelolaan",
    icon: Dumbbell,
    items: [
      {
        title: "Pegawai",
        url: "/staff",
      },
      {
        title: "Loker",
        url: "/lockers",
      },
      {
        title: "POS / Penjualan",
        url: "/pos",
      },
    ],
  },
  {
    title: "Keuangan",
    url: "/finance",
    icon: CreditCard,
  },
  {
    title: "Outlet",
    url: "/outlets",
    icon: Building,
  },
  {
    title: "Pengaturan",
    url: "/settings",
    icon: Settings,
  },
  // {
  //   title: "Pembelian Masa Aktif",
  //   url: "/billing",
  //   icon: CreditCard,
  // },
]

export function AppSidebar({ permissions }: { permissions?: string[] }) {
  const pathname = usePathname()

  // Filter items based on permissions using centralized page access config
  const filteredItems = items.map(item => {
    // If item has sub-items, filter them
    if (item.items) {
      const filteredSubItems = item.items.filter(subItem => 
        hasPageAccess(subItem.url, permissions)
      )
      
      // Only return item if it has visible sub-items
      if (filteredSubItems.length > 0) {
        return { ...item, items: filteredSubItems }
      }
      return null
    }

    // If item is a direct link, check permission using helper
    if (hasPageAccess(item.url!, permissions)) {
      return item
    }
    return null
  }).filter(Boolean) as typeof items

  return (
    <Sidebar>
      <SidebarHeader className="p-4">
        <h1 className="text-2xl font-bold text-primary">Fit2Goal</h1>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Application</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {filteredItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  {item.items ? (
                    <Collapsible defaultOpen className="group/collapsible">
                      <CollapsibleTrigger asChild>
                        <SidebarMenuButton>
                          <item.icon />
                          <span>{item.title}</span>
                          <ChevronDown className="ml-auto transition-transform group-data-[state=open]/collapsible:rotate-180" />
                        </SidebarMenuButton>
                      </CollapsibleTrigger>
                      <CollapsibleContent>
                        <SidebarMenuSub>
                          {item.items.map((subItem) => (
                            <SidebarMenuSubItem key={subItem.title}>
                              <SidebarMenuSubButton asChild isActive={pathname === subItem.url}>
                                <Link href={subItem.url}>
                                  <span>{subItem.title}</span>
                                </Link>
                              </SidebarMenuSubButton>
                            </SidebarMenuSubItem>
                          ))}
                        </SidebarMenuSub>
                      </CollapsibleContent>
                    </Collapsible>
                  ) : (
                    <SidebarMenuButton asChild isActive={pathname === item.url}>
                      <Link href={item.url!}>
                        <item.icon />
                        <span>{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  )}
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  )
}
