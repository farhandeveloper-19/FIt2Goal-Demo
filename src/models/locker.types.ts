export type LockerStatus = 'available' | 'occupied' | 'maintenance' | 'out_of_service'

export interface Locker {
  id: string
  outlet_id: string
  locker_number: string
  status: LockerStatus
  location: string | null
  notes: string | null
  created_at: string
  updated_at: string
}

export interface CreateLockerInput {
  outlet_id: string
  locker_number: string
  location?: string
  notes?: string
}

export interface UpdateLockerInput {
  locker_number?: string
  status?: LockerStatus
  location?: string
  notes?: string
}
