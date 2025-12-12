'use client'

import { Outlet } from '@/models/types'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Button } from '@/components/ui/button'
import { ChevronDown, Store, Check } from 'lucide-react'
import { selectOutlet } from '@/app/select-outlet/actions'

interface OutletSwitcherProps {
  outlets: Outlet[]
  currentOutletId?: string
}

export function OutletSwitcher({ outlets, currentOutletId }: OutletSwitcherProps) {
  const currentOutlet = outlets.find(o => o.id === currentOutletId)

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" className="w-[200px] justify-between">
          <div className="flex items-center truncate">
            <Store className="mr-2 h-4 w-4" />
            <span className="truncate">{currentOutlet?.name || 'Select Outlet'}</span>
          </div>
          <ChevronDown className="ml-2 h-4 w-4 opacity-50" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-[200px]">
        <DropdownMenuLabel>My Outlets</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {outlets.map((outlet) => {
          const isActive = outlet.id === currentOutletId
          
          if (isActive) {
            return (
              <DropdownMenuItem key={outlet.id} disabled className="justify-between">
                <div className="flex items-center">
                  <Store className="mr-2 h-4 w-4" />
                  <span className="font-bold">{outlet.name}</span>
                </div>
                <Check className="h-4 w-4" />
              </DropdownMenuItem>
            )
          }

          return (
            <form key={outlet.id} action={async (formData) => {
              await selectOutlet(formData)
            }}>
              <input type="hidden" name="outlet_id" value={outlet.id} />
              <button type="submit" className="w-full text-left">
                <DropdownMenuItem className="cursor-pointer">
                  <Store className="mr-2 h-4 w-4" />
                  <span>{outlet.name}</span>
                </DropdownMenuItem>
              </button>
            </form>
          )
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
