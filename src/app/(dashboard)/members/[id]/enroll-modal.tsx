/* eslint-disable react-hooks/set-state-in-effect */
'use client'

import { useActionState, useState, useEffect } from 'react'
import { enrollMember, State } from './actions'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Label } from '@/components/ui/label'
import { SubscriptionPlan } from '@/models/types'
import { CreditCard } from 'lucide-react'

interface EnrollModalProps {
  memberId: string
  outletId: string
  plans: SubscriptionPlan[]
}

const initialState: State = { error: null, success: false }

export function EnrollModal({ memberId, outletId, plans }: EnrollModalProps) {
  const [state, formAction, isPending] = useActionState(enrollMember, initialState)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (state.success) {
      setOpen(false)
    }
  }, [state.success])

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="w-full sm:w-auto">
          <CreditCard className="mr-2 h-4 w-4" /> Aktivasi / Perpanjang Langganan
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Aktivasi / Perpanjang Langganan</DialogTitle>
          <DialogDescription>
            Pilih paket langganan yang ingin di aktivasi / perpanjang.
          </DialogDescription>
        </DialogHeader>
        <form action={formAction}>
          <input type="hidden" name="member_id" value={memberId} />
          <input type="hidden" name="outlet_id" value={outletId} />
          
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="plan" className="text-right">
                Paket Langganan
              </Label>
              <Select name="plan_id" required>
                <SelectTrigger className="col-span-3">
                  <SelectValue placeholder="Pilih paket langganan" />
                </SelectTrigger>
                <SelectContent>
                  {plans.map((plan) => (
                    <SelectItem key={plan.id} value={plan.id}>
                      {plan.name} - {plan.price.toLocaleString('id-ID', { style: 'currency', currency: 'IDR' })} ({plan.duration_days} hari)
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {state.error && (
            <div className="text-red-500 text-sm mb-4 text-right">
              {state.error}
            </div>
          )}

          <DialogFooter>
            <Button type="submit" disabled={isPending}>
              {isPending ? 'Memproses...' : 'Konfirmasi'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
