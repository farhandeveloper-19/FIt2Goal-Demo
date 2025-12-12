/* eslint-disable @typescript-eslint/no-explicit-any */
import { getLockers } from '@/services/locker.service'
import { cookies } from 'next/headers'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Plus } from 'lucide-react'
import { AddLockerModal } from './add-locker-modal'
import { EditLockerModal } from './edit-locker-modal'
import { deleteLocker } from './actions'

export default async function LockersPage() {
  const cookieStore = await cookies()
  const outletId = cookieStore.get('selected_outlet_id')?.value

  if (!outletId) {
    return <div>Please select an outlet first.</div>
  }

  const lockers = await getLockers(outletId)

  const getStatusBadge = (status: string) => {
    const variants: Record<string, { variant: 'default' | 'secondary' | 'destructive' | 'outline', className: string }> = {
      available: { variant: 'default', className: 'bg-green-600' },
      occupied: { variant: 'secondary', className: 'bg-blue-600' },
      maintenance: { variant: 'outline', className: 'bg-yellow-600' },
      out_of_service: { variant: 'destructive', className: '' },
    }
    const config = variants[status] || variants.available
    return <Badge variant={config.variant} className={config.className}>{status.replace('_', ' ')}</Badge>
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Daftar Locker</h2>
          <p className="text-muted-foreground">
            Daftar locker untuk outlet ini
          </p>
        </div>
        <AddLockerModal outletId={outletId} />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Daftar Loker</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <table className="w-full text-sm text-left">
              <thead className="bg-muted/50 text-muted-foreground">
                <tr>
                  <th className="p-4 font-medium">Nomor</th>
                  <th className="p-4 font-medium">Lokasi/Kategori</th>
                  <th className="p-4 font-medium">Status</th>
                  <th className="p-4 font-medium">Catatan</th>
                  <th className="p-4 font-medium text-right">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {lockers.map((locker) => (
                  <tr key={locker.id} className="border-t hover:bg-muted/50">
                    <td className="p-4 font-medium">{locker.locker_number}</td>
                    <td className="p-4">{locker.location || '-'}</td>
                    <td className="p-4">{getStatusBadge(locker.status)}</td>
                    <td className="p-4 text-muted-foreground">{locker.notes || '-'}</td>
                    <td className="p-4 text-right">
                      <div className="flex justify-end gap-2">
                        <EditLockerModal locker={locker} />
                        <form action={deleteLocker as any}>
                          <input type="hidden" name="locker_id" value={locker.id} />
                          <Button 
                            type="submit" 
                            variant="ghost" 
                            size="sm"
                            className="text-red-600 hover:text-red-700 hover:bg-red-50"
                          >
                            Hapus
                          </Button>
                        </form>
                      </div>
                    </td>
                  </tr>
                ))}
                {lockers.length === 0 && (
                  <tr>
                    <td colSpan={5} className="p-4 text-center text-muted-foreground">
                      Tidak ada locker ditemukan. Tambahkan locker pertama Anda untuk memulai.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
