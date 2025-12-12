// src\app\(dashboard)\layout.tsx
import { Navbar } from '@/components/layout/navbar'
import { AppSidebar } from '@/components/layout/sidebar'
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar"
import { createClient } from '@/utils/supabase/server'

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  
  let permissions: string[] | undefined = undefined
  
  if (user) {
    // Check if user is staff
    const { data: staff } = await supabase
      .from('staff')
      .select('permissions')
      .eq('user_id', user.id)
      .single()
      
    if (staff) {
      // Staff member - use their specific permissions
      permissions = staff.permissions || []
    }
    // If not staff, permissions remains undefined (owner/admin - full access)
  }

  return (
    <SidebarProvider>
      <AppSidebar permissions={permissions} />
      <main className="w-full">
        <div className="flex items-center border-b">
           <SidebarTrigger className="ml-4" />
           <div className="flex-1">
              <Navbar />
           </div>
        </div>
        <div className="p-8">
          {children}
        </div>
      </main>
    </SidebarProvider>
  )
}
