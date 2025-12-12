/* eslint-disable @typescript-eslint/no-explicit-any */
import { createClient } from '@/utils/supabase/server'

export interface Attendance {
  id: string;
  member_id: string;
  outlet_id: string;
  check_in: string;
  check_out?: string;
  date: string;
}

export async function getAttendanceByMemberId(memberId: string) {
  const supabase = await createClient()
  
  const { data, error } = await supabase
    .from('attendance')
    .select('*, outlets(name)')
    .eq('member_id', memberId)
    .order('check_in', { ascending: false })

  if (error) {
    throw new Error(error.message)
  }

  return data.map((record: any) => ({
    ...record,
    outlet_name: record.outlets?.name
  }))
}

export async function checkInMember(memberId: string, outletId: string) {
  const supabase = await createClient()
  
  // Check if already checked in today and not checked out
  const today = new Date().toISOString().split('T')[0]
  const { data: existing } = await supabase
    .from('attendance')
    .select('*')
    .eq('member_id', memberId)
    .eq('date', today)
    .is('check_out', null)
    .single()

  if (existing) {
    throw new Error('Member is already checked in.')
  }

  const { data, error } = await supabase
    .from('attendance')
    .insert([{
      member_id: memberId,
      outlet_id: outletId,
      check_in: new Date().toISOString(),
      date: today
    }])
    .select()
    .single()

  if (error) {
    throw new Error(error.message)
  }

  return data as Attendance
}

export async function deleteAttendance(id: string) {
  const supabase = await createClient()
  
  const { error } = await supabase
    .from('attendance')
    .delete()
    .eq('id', id)

  if (error) {
    throw new Error(error.message)
  }
}

export async function checkOutMember(attendanceId: string) {
  const supabase = await createClient()
  
  const { data, error } = await supabase
    .from('attendance')
    .update({ check_out: new Date().toISOString() })
    .eq('id', attendanceId)
    .select()
    .single()

  if (error) {
    throw new Error(error.message)
  }

  return data as Attendance
}
