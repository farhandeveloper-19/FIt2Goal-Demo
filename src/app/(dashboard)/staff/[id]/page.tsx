import { getStaffById } from '@/services/staff.service'
import { PermissionsForm } from './permissions-form'
import { EditStaffForm } from './edit-staff-form'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { notFound } from 'next/navigation'

export default async function StaffDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  
  try {
    const staff = await getStaffById(id)
    
    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">{staff.name}</h2>
          <p className="text-muted-foreground">{staff.position} at {staff.outlet_name}</p>
        </div>

        <EditStaffForm staff={staff} />
        
        <Card>
          <CardHeader>
            <CardTitle>Data Login</CardTitle>
            <CardDescription>
              Informasi login default untuk pegawai ini.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Email:</span>
                <span className="text-sm text-muted-foreground">{staff.email || 'Not set'}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Password:</span>
                <span className="text-sm font-mono bg-muted px-2 py-1 rounded">123456</span>
              </div>
              <p className="text-xs text-muted-foreground mt-2">
                Catatan: Pegawai harus mengubah password mereka setelah pertama kali login.
              </p>
            </div>
          </CardContent>
        </Card>
        
        <PermissionsForm staff={staff} />
      </div>
    )
  } catch (error) {
    notFound()
  }
}
