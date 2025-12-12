/* eslint-disable @typescript-eslint/no-explicit-any */
'use server'

import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'

const subscriptionSchema = z.object({
  member_id: z.string().uuid(),
  outlet_id: z.string().uuid(),
  plan_id: z.string().uuid(),
})

export type State = {
  error?: string | null
  success?: boolean
}

export async function createSubscription(prevState: State, formData: FormData): Promise<State> {
  const data = {
    member_id: formData.get('member_id'),
    outlet_id: formData.get('outlet_id'),
    plan_id: formData.get('plan_id'),
  }

  const validated = subscriptionSchema.safeParse(data)

  if (!validated.success) {
    return { error: 'Invalid input', success: false }
  }

  const supabase = await createClient()

  try {
    // 1. Get Plan Details
    const { data: plan, error: planError } = await supabase
      .from('subscription_plans')
      .select('*')
      .eq('id', validated.data.plan_id)
      .single()

    if (planError || !plan) throw new Error('Plan not found')

    // 2. Check for existing active subscription
    const { data: latestSub } = await supabase
      .from('subscriptions')
      .select('*')
      .eq('member_id', validated.data.member_id)
      .eq('status', 'active')
      .order('end_date', { ascending: false })
      .limit(1)
      .single()

    // 3. Create Subscription
    let startDate = new Date()
    
    // If there's an active subscription that ends in the future, start the new one after it
    if (latestSub && new Date(latestSub.end_date) > new Date()) {
      startDate = new Date(latestSub.end_date)
      startDate.setDate(startDate.getDate() + 1) // Start next day
    }

    const endDate = new Date(startDate)
    endDate.setDate(startDate.getDate() + plan.duration_days)

    const { error: subError } = await supabase.from('subscriptions').insert({
      member_id: validated.data.member_id,
      plan_id: plan.id,
      plan_name: plan.name,
      price: plan.price,
      start_date: startDate.toISOString().split('T')[0],
      end_date: endDate.toISOString().split('T')[0],
      status: 'active'
    })

    if (subError) throw subError

    // 4. Update Member Status
    const { error: memberError } = await supabase
      .from('members')
      .update({ status: 'active' })
      .eq('id', validated.data.member_id)

    if (memberError) throw memberError

    // 5. Record Transaction
    const { error: transError } = await supabase.from('transactions').insert({
      outlet_id: validated.data.outlet_id,
      type: 'income',
      category: 'Membership',
      amount: plan.price,
      description: `Enrollment: ${plan.name}`,
      date: new Date().toISOString().split('T')[0]
    })

    if (transError) throw transError

    revalidatePath('/subscriptions')
    revalidatePath('/members') // Also update members list status
    return { success: true, error: null }
  } catch (error: any) {
    console.error('Create Subscription Error:', error)
    return { error: error.message, success: false }
  }
}
