'use client'

import { useState, useTransition } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { updateOutletSettings } from './actions'
import { Outlet } from '@/models/types'
import { useRouter } from 'next/navigation'

interface OutletSettingsFormProps {
  outlet: Outlet
}

export function OutletSettingsForm({ outlet }: OutletSettingsFormProps) {
  const [isPending, startTransition] = useTransition()
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null)
  const router = useRouter()

  const handleSubmit = async (formData: FormData) => {
    startTransition(async () => {
      const result = await updateOutletSettings(formData)
      
      if (result.success) {
        setMessage({ type: 'success', text: 'Outlet settings updated successfully!' })
        router.refresh()
      } else {
        setMessage({ type: 'error', text: result.error || 'Failed to update settings' })
      }

      // Clear message after 3 seconds
      setTimeout(() => setMessage(null), 3000)
    })
  }

  return (
    <form action={handleSubmit} className="space-y-4">
      <input type="hidden" name="outlet_id" value={outlet.id} />
      
      <div className="grid gap-2">
        <Label htmlFor="name">Outlet Name</Label>
        <Input 
          id="name" 
          name="name"
          defaultValue={outlet.name} 
          required
          placeholder="Enter outlet name"
        />
      </div>

      <div className="grid gap-2">
        <Label htmlFor="address">Address</Label>
        <Textarea 
          id="address" 
          name="address"
          defaultValue={outlet.address || ''} 
          placeholder="Enter outlet address"
          rows={3}
        />
      </div>

      {message && (
        <div className={`p-3 rounded-md text-sm ${
          message.type === 'success' 
            ? 'bg-green-50 text-green-800 border border-green-200' 
            : 'bg-red-50 text-red-800 border border-red-200'
        }`}>
          {message.text}
        </div>
      )}

      <Button type="submit" disabled={isPending}>
        {isPending ? 'Saving...' : 'Save Changes'}
      </Button>
    </form>
  )
}
