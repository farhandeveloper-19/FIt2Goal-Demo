/* eslint-disable @typescript-eslint/no-explicit-any */
import { getSubscriptionsByOutletId } from '@/services/subscription.service'
import { getSubscriptionPlans } from '@/services/plan.service'
import { getMembers } from '@/services/member.service'
import { AddSubscriptionForm } from './add-subscription-form'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { format } from 'date-fns'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import { cookies } from 'next/headers'

export default async function SubscriptionsPage() {
  const cookieStore = await cookies()
  const outletId = cookieStore.get('selected_outlet_id')?.value

  if (!outletId) {
    return <div>Please select an outlet first.</div>
  }

  const subscriptions = await getSubscriptionsByOutletId(outletId)
  const plans = await getSubscriptionPlans(outletId)
  const members = await getMembers(outletId)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold tracking-tight">Langganan</h2>
        <AddSubscriptionForm outletId={outletId} plans={plans} members={members} />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Daftar Langganan</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <table className="w-full text-sm text-left">
              <thead className="bg-muted/50 text-muted-foreground">
                <tr>
                  <th className="p-4 font-medium">Member</th>
                  <th className="p-4 font-medium">Paket Langganan</th>
                  <th className="p-4 font-medium">Mulai</th>
                  <th className="p-4 font-medium">Selesai</th>
                  <th className="p-4 font-medium">Harga</th>
                  <th className="p-4 font-medium">Status</th>
                  <th className="p-4 font-medium text-right">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {subscriptions.map((sub: any) => (
                  <tr key={sub.id} className="border-t hover:bg-muted/50">
                    <td className="p-4">
                      <div className="font-medium">{sub.members?.name || 'N/A'}</div>
                      <div className="text-xs text-muted-foreground">{sub.members?.email || 'N/A'}</div>
                    </td>
                    <td className="p-4">{sub.plan_name}</td>
                    <td className="p-4">{format(new Date(sub.start_date), 'MMM d, yyyy')}</td>
                    <td className="p-4">{format(new Date(sub.end_date), 'MMM d, yyyy')}</td>
                    <td className="p-4">{sub.price.toLocaleString('id-ID', { style: 'currency', currency: 'IDR' })}</td>
                    <td className="p-4">
                      <Badge variant={sub.status === 'active' ? 'default' : 'secondary'} className={sub.status === 'active' ? 'bg-green-600' : ''}>
                        {sub.status}
                      </Badge>
                    </td>
                    <td className="p-4 text-right">
                      <Button asChild variant="ghost" size="sm">
                        <Link href={`/subscriptions/${sub.id}`} className='cursor-pointer'>
                          Detail
                        </Link>
                      </Button>
                    </td>
                  </tr>
                ))}
                {subscriptions.length === 0 && (
                  <tr>
                    <td colSpan={7} className="p-4 text-center text-muted-foreground">
                      Tidak ada langganan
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
