'use client'

import { useState, useTransition } from 'react'
import { Button } from '@/components/ui/button'
import { CheckCircle } from 'lucide-react'
import { LockerSelectionModal } from '@/components/features/locker-selection-modal'
import { Locker } from '@/models/locker.types'
import { checkIn, assignLockerToAttendance } from './actions'
import { useRouter } from 'next/navigation'

interface CheckInButtonProps {
  memberId: string
  outletId: string
  availableLockers: Locker[]
}

export function CheckInButton({ memberId, outletId, availableLockers }: CheckInButtonProps) {
  const [showLockerModal, setShowLockerModal] = useState(false)
  const [attendanceId, setAttendanceId] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()
  const router = useRouter()

  const handleCheckIn = async () => {
    startTransition(async () => {
      const formData = new FormData()
      formData.append('member_id', memberId)
      formData.append('outlet_id', outletId)

      const result = await checkIn(formData)
      
      if (result.success && result.attendanceId) {
        setAttendanceId(result.attendanceId.id)
        
        // Show locker selection if lockers are available
        if (availableLockers.length > 0) {
          setShowLockerModal(true)
        } else {
          router.refresh()
        }
      } else if (result.error) {
        alert(result.error)
      }
    })
  }

  const handleSelectLocker = async (lockerId: string) => {
    if (!attendanceId) return

    const result = await assignLockerToAttendance(attendanceId, lockerId)
    
    if (result.success) {
      setShowLockerModal(false)
      router.refresh()
    } else if (result.error) {
      alert(result.error)
    }
  }

  const handleSkip = () => {
    setShowLockerModal(false)
    router.refresh()
  }

  return (
    <>
      <Button 
        onClick={handleCheckIn}
        disabled={isPending}
        variant="outline" 
        className="w-full sm:w-auto border-green-600 text-green-600 hover:bg-green-50"
      >
        <CheckCircle className="mr-2 h-4 w-4" />
        {isPending ? 'Checking In...' : 'Check In'}
      </Button>

      <LockerSelectionModal
        open={showLockerModal}
        lockers={availableLockers}
        onSelectLocker={handleSelectLocker}
        onSkip={handleSkip}
      />
    </>
  )
}
