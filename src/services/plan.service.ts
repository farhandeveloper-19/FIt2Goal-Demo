import { createClient } from '@/utils/supabase/server'
import { SubscriptionPlan } from '@/models/types'

export async function getSubscriptionPlans(outletId: string): Promise<SubscriptionPlan[]> {
  const supabase = await createClient()
  
  const { data, error } = await supabase
    .from('subscription_plans')
    .select('*')
    .eq('outlet_id', outletId)
    .order('price', { ascending: true })

  if (error) {
    console.error('Error fetching plans:', error)
    return []
  }

  return data as SubscriptionPlan[]
}

export async function createSubscriptionPlan(plan: Omit<SubscriptionPlan, 'id' | 'created_at'>) {
  const supabase = await createClient()
  
  const { data, error } = await supabase
    .from('subscription_plans')
    .insert(plan)
    .select()
    .single()

  if (error) throw error
  return data
}

export async function deleteSubscriptionPlan(id: string) {
  const supabase = await createClient()
  
  const { error } = await supabase
    .from('subscription_plans')
    .delete()
    .eq('id', id)

  if (error) throw error
}

export async function updateSubscriptionPlan(id: string, updates: Partial<SubscriptionPlan>) {
  const supabase = await createClient()
  
  const { data, error } = await supabase
    .from('subscription_plans')
    .update(updates)
    .eq('id', id)
    .select()
    .single()

  if (error) throw error
  return data
}
