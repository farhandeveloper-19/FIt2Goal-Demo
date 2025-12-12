/* eslint-disable @typescript-eslint/no-explicit-any */
'use server'

import { createMember, deleteMember } from '@/services/member.service'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'

const memberSchema = z.object({
  name: z.string().min(2),
  email: z.string().email().optional().or(z.literal('')),
  phone: z.string().min(10),
  outlet_id: z.string().uuid(),
  status: z.enum(['active', 'inactive', 'expired']).default('inactive'),
})

export type State = {
  error?: string | null
  success?: boolean
}

export async function addMember(prevState: State, formData: FormData): Promise<State> {
  const data = {
    name: formData.get('name') as string,
    email: formData.get('email') as string,
    phone: formData.get('phone') as string,
    outlet_id: formData.get('outlet_id') as string,
    status: (formData.get('status') as any) || undefined,
  }

  const validated = memberSchema.safeParse(data)

  if (!validated.success) {
    // console.log('Validation Error:', validated.error)
    // console.log('Received Data:', data)
    const errorMessage = Object.entries(validated.error.flatten().fieldErrors)
      .map(([key, errors]) => `${key}: ${errors?.join(', ')}`)
      .join(' | ')
    return { error: `Invalid input: ${errorMessage}`, success: false }
  }

  try {
    await createMember({ ...validated.data, email: validated.data.email || '', join_date: new Date().toISOString().split('T')[0] })
    revalidatePath('/members')
    return { success: true, error: null }
  } catch (error: any) {
    console.error('Add Member Error:', error)
    return { error: error.message, success: false }
  }
}

export async function removeMember(id: string) {
  try {
    await deleteMember(id)
    revalidatePath('/members')
  } catch (error: any) {
    return { error: error.message }
  }
}
