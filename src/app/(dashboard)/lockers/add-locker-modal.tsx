'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Plus } from 'lucide-react'
import { addLocker } from './actions'

export function AddLockerModal({ outletId }: { outletId: string }) {
  const [open, setOpen] = useState(false)

  async function handleSubmit(formData: FormData) {
    const result = await addLocker(formData)
    if (result.success) {
      setOpen(false)
    } else {
      alert(result.error)
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="mr-2 h-4 w-4" />
          Tambah Loker
        </Button>
      </DialogTrigger>
      <DialogContent>
        <form action={handleSubmit}>
          <input type="hidden" name="outlet_id" value={outletId} />
          <DialogHeader>
            <DialogTitle>Tambah Loker</DialogTitle>
            <DialogDescription>
              Tambahkan loker baru untuk anggota
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="locker_number">Nomor Loker *</Label>
              <Input
                id="locker_number"
                name="locker_number"
                placeholder="e.g., A1, B2, C3"
                required
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="location">Lokasi/Kategori</Label>
              <Input
                id="location"
                name="location"
                placeholder="e.g., Lantai 1, Laki-laki"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="notes">Catatan</Label>
              <Textarea
                id="notes"
                name="notes"
                placeholder="Catatan tambahan..."
              />
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Batal
            </Button>
            <Button type="submit">Tambah Loker</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
