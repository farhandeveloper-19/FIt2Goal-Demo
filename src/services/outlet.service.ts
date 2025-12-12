import { createClient } from '@/utils/supabase/server'
import { Outlet } from '@/models/types'

export async function getOutlets() {
  const supabase = await createClient()
  
  const { data, error } = await supabase
    .from('outlets')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) {
    throw new Error(error.message)
  }

  return data as Outlet[]
}

export async function getOutletById(id: string) {
  const supabase = await createClient()
  
  const { data, error } = await supabase
    .from('outlets')
    .select('*')
    .eq('id', id)
    .single()

  if (error) {
    throw new Error(error.message)
  }

  return data as Outlet
}

export async function createOutlet(outlet: Omit<Outlet, 'id' | 'created_at' | 'owner_id'>) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) throw new Error('Unauthorized')

  const { data, error } = await supabase
    .from('outlets')
    .insert([{ ...outlet, owner_id: user.id }])
    .select()
    .single()

  if (error) {
    throw new Error(error.message)
  }

  return data as Outlet
}

export async function deleteOutlet(id: string) {
  const supabase = await createClient()
  
  const { error } = await supabase
    .from('outlets')
    .delete()
    .eq('id', id)

  if (error) {
    throw new Error(error.message)
  }
}

export async function updateOutlet(id: string, updates: Partial<Omit<Outlet, 'id' | 'created_at' | 'owner_id'>>) {
  const supabase = await createClient()
  
  const { data, error } = await supabase
    .from('outlets')
    .update(updates)
    .eq('id', id)
    .select()
    .single()

  if (error) {
    throw new Error(error.message)
  }

  return data as Outlet
}
