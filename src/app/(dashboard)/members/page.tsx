// @page-access: /members
import { getMembers } from '@/services/member.service'
import { DataTable } from '@/components/ui/data-table'
import { columns } from './columns'
import { cookies } from 'next/headers'

import { AddMemberForm } from '@/components/features/add-member-form'

export default async function MembersPage() {
  const cookieStore = await cookies()
  const outletId = cookieStore.get('selected_outlet_id')?.value

  if (!outletId) {
    return <div>Please select an outlet</div>
  }

  const members = await getMembers(outletId)
  
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold tracking-tight">Daftar Member</h2>
        <AddMemberForm outletId={outletId} />
      </div>

      <DataTable columns={columns} data={members} searchKey="name" />
    </div>
  )
}
