/* eslint-disable @typescript-eslint/no-explicit-any */
import { createClient } from '@/utils/supabase/server'
import { Member } from '@/models/types'

export async function getMembers(outletId: string) {
  const supabase = await createClient()
  
  const { data, error } = await supabase
    .from('members')
    .select('*, outlets(name)')
    .eq('outlet_id', outletId)
    .order('created_at', { ascending: false })

  if (error) {
    throw new Error(error.message)
  }

  // Flatten the outlet name for easier display
  return data.map((member: any) => ({
    ...member,
    outlet_name: member.outlets?.name
  }))
}

export async function getMemberById(id: string) {
  const supabase = await createClient()
  
  const { data, error } = await supabase
    .from('members')
    .select('*, outlets(name)')
    .eq('id', id)
    .single()

  if (error) {
    throw new Error(error.message)
  }

  return {
    ...data,
    outlet_name: data.outlets?.name
  } as Member & { outlet_name: string }
}

export async function createMember(member: Omit<Member, 'id' | 'created_at'>) {
  const supabase = await createClient()
  
  const { data, error } = await supabase
    .from('members')
    .insert([member])
    .select()
    .single()

  if (error) {
    throw new Error(error.message)
  }

  return data as Member
}

export async function deleteMember(id: string) {
  const supabase = await createClient()
  
  const { error } = await supabase
    .from('members')
    .delete()
    .eq('id', id)

  if (error) {
    throw new Error(error.message)
  }
}
