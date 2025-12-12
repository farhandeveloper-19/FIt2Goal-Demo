/* eslint-disable @typescript-eslint/no-explicit-any */
'use server'

import { updateOutlet } from '@/services/outlet.service'
import { revalidatePath } from 'next/cache'

export async function updateOutletSettings(formData: FormData) {
  const outletId = formData.get('outlet_id') as string
  const name = formData.get('name') as string
  const address = formData.get('address') as string

  try {
    await updateOutlet(outletId, { name, address })
    revalidatePath('/settings')
    return { success: true, error: null }
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}
