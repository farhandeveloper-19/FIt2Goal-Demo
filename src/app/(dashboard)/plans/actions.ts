/* eslint-disable @typescript-eslint/no-explicit-any */
'use server'

import { createSubscriptionPlan, deleteSubscriptionPlan, updateSubscriptionPlan } from '@/services/plan.service'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'

const planSchema = z.object({
  name: z.string().min(2),
  description: z.string().optional(),
  price: z.coerce.number().min(0),
  duration_days: z.coerce.number().min(1),
  outlet_id: z.string().uuid(),
  type: z.enum(['daily', 'weekly', 'monthly', 'yearly', 'custom']),
})

export type State = {
  error?: string | null
  success?: boolean
}

export async function addPlan(prevState: State, formData: FormData): Promise<State> {
  const data = {
    name: formData.get('name'),
    description: formData.get('description'),
    price: formData.get('price'),
    duration_days: formData.get('duration_days'),
    outlet_id: formData.get('outlet_id'),
    type: formData.get('type'),
  }

  const validated = planSchema.safeParse(data)

  if (!validated.success) {
    const errorMessage = Object.entries(validated.error.flatten().fieldErrors)
      .map(([key, errors]) => `${key}: ${errors?.join(', ')}`)
      .join(' | ')
    return { error: `Invalid input: ${errorMessage}`, success: false }
  }

  try {
    await createSubscriptionPlan(validated.data)
    revalidatePath('/plans')
    return { success: true, error: null }
  } catch (error: any) {
    console.error('Add Plan Error:', error)
    return { error: error.message, success: false }
  }
}

export async function editPlan(prevState: State, formData: FormData): Promise<State> {
  const id = formData.get('id') as string
  
  const data = {
    name: formData.get('name'),
    description: formData.get('description'),
    price: formData.get('price'),
    duration_days: formData.get('duration_days'),
    outlet_id: formData.get('outlet_id'),
    type: formData.get('type'),
  }

  const validated = planSchema.safeParse(data)

  if (!validated.success) {
    const errorMessage = Object.entries(validated.error.flatten().fieldErrors)
      .map(([key, errors]) => `${key}: ${errors?.join(', ')}`)
      .join(' | ')
    return { error: `Invalid input: ${errorMessage}`, success: false }
  }

  try {
    await updateSubscriptionPlan(id, validated.data)
    revalidatePath('/plans')
    return { success: true, error: null }
  } catch (error: any) {
    console.error('Edit Plan Error:', error)
    return { error: error.message, success: false }
  }
}


export async function removePlan(id: string) {
  try {
    await deleteSubscriptionPlan(id)
    revalidatePath('/plans')
  } catch (error: any) {
    return { error: error.message }
  }
}
