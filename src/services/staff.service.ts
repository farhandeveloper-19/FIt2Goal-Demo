/* eslint-disable @typescript-eslint/no-explicit-any */
import { createClient } from '@/utils/supabase/server'
import { Staff } from '@/models/types'

export async function getStaff(outletId: string) {
  const supabase = await createClient()
  
  const { data, error } = await supabase
    .from('staff')
    .select('*, outlets(name)')
    .eq('outlet_id', outletId)
    .order('created_at', { ascending: false })

  if (error) {
    throw new Error(error.message)
  }

  return data.map((staff: any) => ({
    ...staff,
    outlet_name: staff.outlets?.name
  }))
}

export async function createStaff(staff: Omit<Staff, 'id' | 'created_at'>) {
  const supabase = await createClient()
  
  const { data, error } = await supabase
    .from('staff')
    .insert([staff])
    .select()
    .single()

  if (error) {
    throw new Error(error.message)
  }

  return data as Staff
}

export async function deleteStaff(id: string) {
  const supabase = await createClient()
  
  const { error } = await supabase
    .from('staff')
    .delete()
    .eq('id', id)

  if (error) {
    throw new Error(error.message)
  }
}

export async function updateStaff(id: string, updates: Partial<Staff>) {
  const supabase = await createClient()
  
  const { data, error } = await supabase
    .from('staff')
    .update(updates)
    .eq('id', id)
    .select()
    .single()

  if (error) {
    throw new Error(error.message)
  }

  return data as Staff
}

export async function getStaffById(id: string) {
  const supabase = await createClient()
  
  const { data, error } = await supabase
    .from('staff')
    .select('*, outlets(name)')
    .eq('id', id)
    .single()

  if (error) {
    throw new Error(error.message)
  }

  return {
    ...data,
    outlet_name: data.outlets?.name
  } as Staff
}
