/* eslint-disable @typescript-eslint/no-explicit-any */
import { createClient } from '@/utils/supabase/server'
import { Subscription } from '@/models/types'

/**
 * Member Subscription Service - Manages gym member subscriptions
 * Note: This is different from billing.service.ts which manages outlet SaaS subscriptions
 */

export async function getSubscriptionsByOutletId(outletId: string) {
  const supabase = await createClient()
  
  const { data, error } = await supabase
    .from('subscriptions')
    .select(`
      *,
      members!inner(id, name, email, phone, outlet_id),
      subscription_plans(*)
    `)
    .eq('members.outlet_id', outletId)
    .order('created_at', { ascending: false })

  if (error) {
    throw new Error(error.message)
  }

  return data
}

export async function getSubscriptionsByMemberId(memberId: string) {
  const supabase = await createClient()
  
  const { data, error } = await supabase
    .from('subscriptions')
    .select('*, subscription_plans(*)')
    .eq('member_id', memberId)
    .order('created_at', { ascending: false })

  if (error) {
    throw new Error(error.message)
  }

  return data
}

export async function createSubscription(subscription: Omit<Subscription, 'id' | 'created_at'>) {
  const supabase = await createClient()
  
  const { data, error } = await supabase
    .from('subscriptions')
    .insert([subscription])
    .select()
    .single()

  if (error) {
    throw new Error(error.message)
  }

  return data as Subscription
}

export async function getExpiringSubscriptions(outletId: string) {
  const supabase = await createClient()
  
  const threeDaysFromNow = new Date()
  threeDaysFromNow.setDate(threeDaysFromNow.getDate() + 3)

  const { data, error } = await supabase
    .from('subscriptions')
    .select(`
      *,
      members!inner(id, name, email, phone, outlet_id),
      subscription_plans(id, name, type)
    `)
    .eq('members.outlet_id', outletId)
    .lte('end_date', threeDaysFromNow.toISOString())
    .gte('end_date', new Date().toISOString())
    .order('end_date', { ascending: true })

  if (error) {
    throw new Error(error.message)
  }

  // Filter out daily subscriptions
  const filtered = data?.filter(sub => {
    const plan = sub.subscription_plans as any
    return plan?.type !== 'daily'
  })

  return filtered || []
}
