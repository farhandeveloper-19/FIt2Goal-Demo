/* eslint-disable @typescript-eslint/no-explicit-any */
// @page-access: /plans
import { getSubscriptionPlans } from '@/services/plan.service'
import { AddPlanForm } from './add-plan-form'
import { EditPlanForm } from './edit-plan-form'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Trash2, Calendar } from 'lucide-react'
import { removePlan } from './actions'
import { cookies } from 'next/headers'

export default async function PlansPage() {
  const cookieStore = await cookies()
  const outletId = cookieStore.get('selected_outlet_id')?.value

  if (!outletId) return <div>Please select an outlet</div>

  const plans = await getSubscriptionPlans(outletId)

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold tracking-tight">Paket Langganan</h2>
        <AddPlanForm outletId={outletId} />
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {plans.map((plan) => (
          <Card key={plan.id}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                {plan.name}
              </CardTitle>
              <div className="flex items-center gap-2">
                <EditPlanForm plan={plan} />
                <form action={removePlan.bind(null, plan.id) as any}>
                  <Button variant="ghost" size="icon" className="text-red-500 hover:text-red-700">
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </form>
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold mt-2">{plan.price.toLocaleString('id-ID', { style: 'currency', currency: 'IDR' })}</div>
              <div className="flex items-center text-sm text-muted-foreground mt-1">
                <Calendar className="mr-1 h-4 w-4" />
                {plan.duration_days} hari
              </div>
              {plan.description && (
                <p className="text-sm text-muted-foreground mt-4">
                  {plan.description}
                </p>
              )}
            </CardContent>
          </Card>
        ))}
        {plans.length === 0 && (
          <div className="col-span-full text-center py-10 text-muted-foreground">
            Tidak ada paket langganan
          </div>
        )}
      </div>
    </div>
  )
}
