/* eslint-disable @typescript-eslint/no-explicit-any */
import { getStaff } from '@/services/staff.service'
import { getOutlets } from '@/services/outlet.service'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Trash2, User } from 'lucide-react'
import { removeStaff } from './actions'
import { AddStaffForm } from './add-staff-form'
import { cookies } from 'next/headers'
import Link from 'next/link'

export default async function StaffPage() {
  const cookieStore = await cookies()
  const outletId = cookieStore.get('selected_outlet_id')?.value

  if (!outletId) return <div>Please select an outlet</div>

  const staffList = await getStaff(outletId)

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold tracking-tight">Pegawai</h2>
        <AddStaffForm outletId={outletId} />
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {staffList.map((staff) => (
          <Card key={staff.id}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium hover:underline">
                <Link href={`/staff/${staff.id}`}>
                  {staff.name}
                </Link>
              </CardTitle>
              <form action={removeStaff.bind(null, staff.id) as any}>
                <Button variant="ghost" size="icon" className="text-red-500 hover:text-red-700">
                  <Trash2 className="h-4 w-4" />
                </Button>
              </form>
            </CardHeader>
            <CardContent>
              <div className="flex items-center text-sm text-muted-foreground mt-2">
                <User className="mr-1 h-4 w-4" />
                {staff.position}
              </div>
              <div className="text-xs text-muted-foreground mt-1">
                Outlet: {staff.outlet_name}
              </div>
              <div className="text-lg font-bold mt-2">
                {staff.salary.toLocaleString('id-ID', { style: 'currency', currency: 'IDR' })}/bulan
              </div>
              <Link href={`/staff/${staff.id}`} className="w-full">
                <Button variant="outline" className="w-full mt-4">
                  Detail
                </Button>
              </Link>
            </CardContent>
          </Card>
        ))}
        {staffList.length === 0 && (
          <div className="col-span-full text-center py-10 text-muted-foreground">
            Tidak ada pegawai.
          </div>
        )}
      </div>
    </div>
  )
}
