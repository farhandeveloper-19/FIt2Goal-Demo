/* eslint-disable @typescript-eslint/no-explicit-any */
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Locker } from '@/models/locker.types'
import { editLocker } from './actions'

export function EditLockerModal({ locker }: { locker: Locker }) {
  const [open, setOpen] = useState(false)
  const [status, setStatus] = useState(locker.status)

  async function handleSubmit(formData: FormData) {
    formData.set('status', status)
    const result = await editLocker(formData)
    if (result.success) {
      setOpen(false)
    } else {
      alert(result.error)
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="sm">
          Ubah
        </Button>
      </DialogTrigger>
      <DialogContent>
        <form action={handleSubmit}>
          <input type="hidden" name="locker_id" value={locker.id} />
          <DialogHeader>
            <DialogTitle>Ubah Loker</DialogTitle>
            <DialogDescription>
              Ubah informasi loker
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="locker_number">Nomor Loker *</Label>
              <Input
                id="locker_number"
                name="locker_number"
                defaultValue={locker.locker_number}
                required
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="status">Status</Label>
              <Select value={status} onValueChange={(value: any) => setStatus(value)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="available">Kosong</SelectItem>
                  <SelectItem value="occupied">Terpakai</SelectItem>
                  <SelectItem value="maintenance">Perawatan</SelectItem>
                  <SelectItem value="out_of_service">Rusak</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="location">Lokasi/Kategori</Label>
              <Input
                id="location"
                name="location"
                defaultValue={locker.location || ''}
                placeholder="e.g., Lantai 1, Laki-laki"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="notes">Catatan</Label>
              <Textarea
                id="notes"
                name="notes"
                defaultValue={locker.notes || ''}
                placeholder="Catatan tambahan..."
              />
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Batal
            </Button>
            <Button type="submit">Simpan Perubahan</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
