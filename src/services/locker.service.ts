import { createClient } from '@/utils/supabase/server'
import { Locker, CreateLockerInput, UpdateLockerInput } from '@/models/locker.types'

/**
 * Get all lockers for an outlet
 */
export async function getLockers(outletId: string): Promise<Locker[]> {
  const supabase = await createClient()
  
  const { data, error } = await supabase
    .from('lockers')
    .select('*')
    .eq('outlet_id', outletId)
    .order('locker_number', { ascending: true })

  if (error) {
    throw new Error(error.message)
  }

  return data as Locker[]
}

/**
 * Get available lockers for an outlet
 */
export async function getAvailableLockers(outletId: string): Promise<Locker[]> {
  const supabase = await createClient()
  
  const { data, error } = await supabase
    .rpc('get_available_lockers', { p_outlet_id: outletId })

  if (error) {
    throw new Error(error.message)
  }

  return data as Locker[]
}

/**
 * Get locker by ID
 */
export async function getLockerById(lockerId: string): Promise<Locker> {
  const supabase = await createClient()
  
  const { data, error } = await supabase
    .from('lockers')
    .select('*')
    .eq('id', lockerId)
    .single()

  if (error) {
    throw new Error(error.message)
  }

  return data as Locker
}

/**
 * Create a new locker
 */
export async function createLocker(input: CreateLockerInput): Promise<Locker> {
  const supabase = await createClient()
  
  const { data, error } = await supabase
    .from('lockers')
    .insert({
      outlet_id: input.outlet_id,
      locker_number: input.locker_number,
      location: input.location || null,
      notes: input.notes || null,
      status: 'available'
    })
    .select()
    .single()

  if (error) {
    throw new Error(error.message)
  }

  return data as Locker
}

/**
 * Update locker
 */
export async function updateLocker(lockerId: string, input: UpdateLockerInput): Promise<Locker> {
  const supabase = await createClient()
  
  const { data, error } = await supabase
    .from('lockers')
    .update(input)
    .eq('id', lockerId)
    .select()
    .single()

  if (error) {
    throw new Error(error.message)
  }

  return data as Locker
}

/**
 * Delete locker
 */
export async function deleteLocker(lockerId: string): Promise<void> {
  const supabase = await createClient()
  
  const { error } = await supabase
    .from('lockers')
    .delete()
    .eq('id', lockerId)

  if (error) {
    throw new Error(error.message)
  }
}

/**
 * Assign locker to attendance
 */
export async function assignLocker(attendanceId: string, lockerId: string): Promise<void> {
  const supabase = await createClient()
  
  // Update attendance with locker
  const { error: attendanceError } = await supabase
    .from('attendance')
    .update({ locker_id: lockerId })
    .eq('id', attendanceId)

  if (attendanceError) {
    throw new Error(attendanceError.message)
  }

  // Update locker status to occupied
  const { error: lockerError } = await supabase
    .from('lockers')
    .update({ status: 'occupied' })
    .eq('id', lockerId)

  if (lockerError) {
    throw new Error(lockerError.message)
  }
}

/**
 * Release locker (on check-out)
 */
export async function releaseLocker(lockerId: string): Promise<void> {
  const supabase = await createClient()
  
  const { error } = await supabase
    .from('lockers')
    .update({ status: 'available' })
    .eq('id', lockerId)

  if (error) {
    throw new Error(error.message)
  }
}
