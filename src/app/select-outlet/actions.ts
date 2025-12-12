'use server'

import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'

export async function selectOutlet(formData: FormData) {
  const outletId = formData.get('outlet_id') as string
  
  if (!outletId) {
    return { error: 'Please select an outlet' }
  }

  const cookieStore = await cookies()
  cookieStore.set('selected_outlet_id', outletId, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
  })

  redirect('/dashboard')
}
