// src\components\layout\navbar.tsx

import { Button } from '@/components/ui/button'
import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import { getOutlets } from '@/services/outlet.service'
import { cookies } from 'next/headers'
import { OutletSwitcher } from './outlet-switcher'
import { UserMenu } from './user-menu'

export async function Navbar() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  const outlets = await getOutlets()
  const cookieStore = await cookies()
  const currentOutletId = cookieStore.get('selected_outlet_id')?.value

  const signOut = async () => {
    "use server"
    const supabase = await createClient()
    await supabase.auth.signOut()
    redirect('/login')
  }

  return (
    <div className="flex items-center justify-between p-4 h-full">
      <div className="flex items-center">
        <OutletSwitcher outlets={outlets} currentOutletId={currentOutletId} />
      </div>
      <div className="flex items-center gap-x-4">
        <UserMenu userEmail={user?.email} formAction={signOut} />
      </div>
    </div>
  )
}
