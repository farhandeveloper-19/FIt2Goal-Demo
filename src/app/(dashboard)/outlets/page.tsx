/* eslint-disable @typescript-eslint/no-explicit-any */
import { getOutlets } from '@/services/outlet.service'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Plus, MapPin, Trash2 } from 'lucide-react'
import { addOutlet, removeOutlet } from './actions'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"

export default async function OutletsPage() {
  const outlets = await getOutlets()

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold tracking-tight">Daftar Outlet</h2>
        <Dialog>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" /> Tambah Outlet
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Tambah Outlet</DialogTitle>
              <DialogDescription>
               Tambahkan outlet baru untuk gym Anda.
              </DialogDescription>
            </DialogHeader>
            <form action={addOutlet as any}>
              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="name" className="text-right">
                    Nama
                  </Label>
                  <Input id="name" name="name" className="col-span-3" required />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="address" className="text-right">
                    Alamat
                  </Label>
                  <Input id="address" name="address" className="col-span-3" required />
                </div>
              </div>
              <DialogFooter>
                <Button type="submit">Simpan</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {outlets.map((outlet) => (
          <Card key={outlet.id}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                {outlet.name}
              </CardTitle>
              <form action={removeOutlet.bind(null, outlet.id) as any}>
                <Button variant="ghost" size="icon" className="text-red-500 hover:text-red-700">
                  <Trash2 className="h-4 w-4" />
                </Button>
              </form>
            </CardHeader>
            <CardContent>
              <div className="flex items-center text-sm text-muted-foreground mt-2">
                <MapPin className="mr-1 h-4 w-4" />
                {outlet.address}
              </div>
            </CardContent>
          </Card>
        ))}
        {outlets.length === 0 && (
          <div className="col-span-full text-center py-10 text-muted-foreground">
            Tidak ada outlet ditemukan. Buat satu untuk mulai.
          </div>
        )}
      </div>
    </div>
  )
}
