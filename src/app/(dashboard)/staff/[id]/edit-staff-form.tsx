'use client'

import { Staff } from '@/models/types'
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { useActionState } from 'react'
import { updateStaffDetails } from './actions'

interface EditStaffFormProps {
  staff: Staff
}

const initialState = {
  error: null as string | null,
  success: false
}

export function EditStaffForm({ staff }: EditStaffFormProps) {
  const [state, formAction, isPending] = useActionState(updateStaffDetails, initialState)

  return (
    <Card>
      <CardHeader>
        <CardTitle>Ubah Data Pegawai</CardTitle>
        <CardDescription>
          Ubah data pegawai ini.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form action={formAction} className="space-y-4">
          <input type="hidden" name="id" value={staff.id} />
          
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name">Nama</Label>
              <Input id="name" name="name" defaultValue={staff.name} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="position">Posisi</Label>
              <Input id="position" name="position" defaultValue={staff.position} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="salary">Gaji</Label>
              <Input id="salary" name="salary" type="number" defaultValue={staff.salary} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="role">Role</Label>
              <Select name="role" defaultValue={staff.role || 'staff'}>
                <SelectTrigger>
                  <SelectValue placeholder="Select role" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="trainer">Personal Trainer</SelectItem>
                  <SelectItem value="admin">Admin</SelectItem>
                  <SelectItem value="receptionist">Receptionist</SelectItem>
                  <SelectItem value="staff">Staff</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {state.error && (
            <div className="text-red-500 text-sm">
              {state.error}
            </div>
          )}
          
          {state.success && (
            <div className="text-green-500 text-sm">
              Data berhasil diubah.
            </div>
          )}

          <div className="flex justify-end">
            <Button type="submit" disabled={isPending}>
              {isPending ? 'Menyimpan...' : 'Simpan'}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
