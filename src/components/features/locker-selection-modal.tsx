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
} from '@/components/ui/dialog'
import { Badge } from '@/components/ui/badge'
import { Locker } from '@/models/locker.types'
import { Lock } from 'lucide-react'

interface LockerSelectionModalProps {
  open: boolean
  onOpenChange?: (open: boolean) => void
  lockers: Locker[]
  onSelectLocker: (lockerId: string) => void
  onSkip: () => void
}

export function LockerSelectionModal({
  open,
  onOpenChange,
  lockers,
  onSelectLocker,
  onSkip,
}: LockerSelectionModalProps) {
  const [selectedLocker, setSelectedLocker] = useState<string | null>(null)

  const handleConfirm = () => {
    if (selectedLocker) {
      onSelectLocker(selectedLocker)
    }
  }

  return (
    <Dialog open={open}>
      <DialogContent 
        className="max-w-2xl"
        onPointerDownOutside={(e) => e.preventDefault()}
        onEscapeKeyDown={(e) => e.preventDefault()}
        onInteractOutside={(e) => e.preventDefault()}
      >
        <DialogHeader>
          <DialogTitle>Pilih Loker</DialogTitle>
          <DialogDescription>
            Pilih loker yang ingin digunakan (optional)
          </DialogDescription>
        </DialogHeader>
        
        <div className="grid grid-cols-4 gap-3 py-4 max-h-96 overflow-y-auto">
          {lockers.map((locker) => (
            <button
              key={locker.id}
              type="button"
              onClick={() => setSelectedLocker(locker.id)}
              className={`
                relative p-4 border-2 rounded-lg transition-all
                ${selectedLocker === locker.id 
                  ? 'border-primary bg-primary/10' 
                  : 'border-border hover:border-primary/50'
                }
              `}
            >
              <div className="flex flex-col items-center gap-2">
                <Lock className="h-6 w-6" />
                <span className="font-bold">{locker.locker_number}</span>
                {locker.location && (
                  <span className="text-xs text-muted-foreground">
                    {locker.location}
                  </span>
                )}
              </div>
            </button>
          ))}
        </div>

        {lockers.length === 0 && (
          <div className="text-center py-8 text-muted-foreground">
            Tidak ada loker yang tersedia
          </div>
        )}

        <DialogFooter className="flex justify-between sm:justify-between">
          <Button type="button" variant="outline" onClick={onSkip}>
            Lewati
          </Button>
          <Button 
            type="button" 
            onClick={handleConfirm}
            disabled={!selectedLocker}
          >
            Konfirmasi
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
