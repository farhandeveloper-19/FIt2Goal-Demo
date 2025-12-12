'use client'

import { Staff } from '@/models/types'
import { Checkbox } from "@/components/ui/checkbox"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { updateStaffPermissions } from './actions'

interface PermissionsFormProps {
  staff: Staff
}

const AVAILABLE_PERMISSIONS = [
  { id: '/dashboard', label: 'Beranda' },
  { id: '/members', label: 'Kelola Member' },
  { id: '/subscriptions', label: 'Kelola langganan member' },
  { id: '/plans', label: 'Kelola Paket langganan' },
  { id: '/staff', label: 'Kelola Pegawai' },
  { id: '/outlets', label: 'Daftar Outlet' },
  { id: '/lockers', label: 'Daftar Loker' },
  { id: '/pos', label: 'POS & Penjualan' },
  { id: '/finance', label: 'Kelola Keuangan' },
  { id: '/settings', label: 'pengaturan' },
]

export function PermissionsForm({ staff }: PermissionsFormProps) {
  const [permissions, setPermissions] = useState<string[]>(staff.permissions || [])
  const [isPending, startTransition] = useTransition()
  const router = useRouter()

  const handlePermissionChange = (permissionId: string, checked: boolean) => {
    setPermissions(prev => 
      checked 
        ? [...prev, permissionId]
        : prev.filter(id => id !== permissionId)
    )
  }

  const handleSave = () => {
    startTransition(async () => {
      try {
        await updateStaffPermissions(staff.id, permissions)
        router.refresh()
      } catch (error) {
        console.error('Failed to update permissions:', error)
      }
    })
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Hak akses</CardTitle>
        <CardDescription>
          Pilih halaman/fitur yang dapat diakses oleh pegawai ini.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {AVAILABLE_PERMISSIONS.map((permission) => (
            <div key={permission.id} className="flex items-center space-x-2">
              <Checkbox 
                id={permission.id} 
                checked={permissions.includes(permission.id)}
                onCheckedChange={(checked) => handlePermissionChange(permission.id, checked as boolean)}
              />
              <Label htmlFor={permission.id}>{permission.label}</Label>
            </div>
          ))}
        </div>
        <div className="flex justify-end">
          <Button onClick={handleSave} disabled={isPending}>
            {isPending ? 'Menyimpan...' : 'Simpan hak akses'}
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
