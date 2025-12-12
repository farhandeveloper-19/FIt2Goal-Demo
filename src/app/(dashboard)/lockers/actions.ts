/* eslint-disable @typescript-eslint/no-explicit-any */
'use server'

import { createLocker, updateLocker, deleteLocker as deleteLockerService } from '@/services/locker.service'
import { revalidatePath } from 'next/cache'

export async function addLocker(formData: FormData) {
  const outletId = formData.get('outlet_id') as string
  const lockerNumber = formData.get('locker_number') as string
  const location = formData.get('location') as string
  const notes = formData.get('notes') as string

  try {
    await createLocker({
      outlet_id: outletId,
      locker_number: lockerNumber,
      location: location || undefined,
      notes: notes || undefined,
    })

    revalidatePath('/lockers')
    return { success: true }
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}

export async function editLocker(formData: FormData) {
  const lockerId = formData.get('locker_id') as string
  const lockerNumber = formData.get('locker_number') as string
  const status = formData.get('status') as any
  const location = formData.get('location') as string
  const notes = formData.get('notes') as string

  try {
    await updateLocker(lockerId, {
      locker_number: lockerNumber,
      status,
      location: location || undefined,
      notes: notes || undefined,
    })

    revalidatePath('/lockers')
    return { success: true }
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}

export async function deleteLocker(formData: FormData) {
  const lockerId = formData.get('locker_id') as string

  try {
    await deleteLockerService(lockerId)
    revalidatePath('/lockers')
    return { success: true }
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}
