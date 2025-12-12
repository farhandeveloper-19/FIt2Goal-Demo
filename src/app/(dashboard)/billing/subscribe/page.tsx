import { getSubscriptionTierById } from '@/services/billing.service'
import { getCurrentSubscription } from '@/services/billing.service'
import { cookies } from 'next/headers'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Check, ArrowLeft } from 'lucide-react'
import Link from 'next/link'
import { SubscribeForm } from './subscribe-form'

export default async function SubscribePage({
  searchParams,
}: {
  searchParams: Promise<{ tier?: string }>
}) {
  const params = await searchParams
  const tierId = params.tier

  if (!tierId) {
    return (
      <div className="flex flex-col items-center justify-center h-96 space-y-4">
        <p className="text-muted-foreground">No subscription tier selected</p>
        <Link href="/billing/plans">
          <Button>View Plans</Button>
        </Link>
      </div>
    )
  }

  const cookieStore = await cookies()
  const outletId = cookieStore.get('selected_outlet_id')?.value

  if (!outletId) {
    return (
      <div className="flex items-center justify-center h-96">
        <p className="text-muted-foreground">Please select an outlet first</p>
      </div>
    )
  }

  const tier = await getSubscriptionTierById(tierId)
  const currentSubscription = await getCurrentSubscription(outletId)

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(price)
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/billing/plans">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Subscribe to {tier.name}</h2>
          <p className="text-muted-foreground">
            Complete your subscription
          </p>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Plan Summary */}
        <Card>
          <CardHeader>
            <CardTitle>Plan Summary</CardTitle>
            <CardDescription>Review your selected plan</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <h3 className="text-2xl font-bold">{tier.name}</h3>
              <p className="text-sm text-muted-foreground">{tier.description}</p>
            </div>

            {/* Pricing */}
            <div className="border-t pt-4">
              <p className="text-sm font-medium text-muted-foreground mb-2">Pricing Options</p>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm">Monthly</span>
                  <span className="font-semibold">{formatPrice(tier.monthly_price)}</span>
                </div>
                {tier.quarterly_price && (
                  <div className="flex justify-between">
                    <span className="text-sm">Quarterly</span>
                    <div className="text-right">
                      <span className="font-semibold">{formatPrice(tier.quarterly_price)}</span>
                      <Badge variant="secondary" className="ml-2">Save 10%</Badge>
                    </div>
                  </div>
                )}
                {tier.yearly_price && (
                  <div className="flex justify-between">
                    <span className="text-sm">Yearly</span>
                    <div className="text-right">
                      <span className="font-semibold">{formatPrice(tier.yearly_price)}</span>
                      <Badge variant="secondary" className="ml-2">Save 20%</Badge>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Limits */}
            <div className="border-t pt-4">
              <p className="text-sm font-medium text-muted-foreground mb-2">Included</p>
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-green-600" />
                  <span className="text-sm">
                    {tier.max_members ? `Up to ${tier.max_members} members` : 'Unlimited members'}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-green-600" />
                  <span className="text-sm">
                    {tier.max_staff ? `Up to ${tier.max_staff} staff` : 'Unlimited staff'}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-green-600" />
                  <span className="text-sm">
                    {tier.max_trainers ? `Up to ${tier.max_trainers} trainers` : 'Unlimited trainers'}
                  </span>
                </div>
              </div>
            </div>

            {/* Features */}
            {tier.features && tier.features.length > 0 && (
              <div className="border-t pt-4">
                <p className="text-sm font-medium text-muted-foreground mb-2">Features</p>
                <div className="space-y-2">
                  {tier.features.slice(0, 5).map((feature, index) => (
                    <div key={index} className="flex items-center gap-2">
                      <Check className="h-4 w-4 text-green-600" />
                      <span className="text-sm capitalize">
                        {feature.replace(/_/g, ' ')}
                      </span>
                    </div>
                  ))}
                  {tier.features.length > 5 && (
                    <p className="text-sm text-muted-foreground">
                      +{tier.features.length - 5} more features
                    </p>
                  )}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Subscription Form */}
        <SubscribeForm 
          tier={tier} 
          outletId={outletId}
          currentSubscription={currentSubscription}
        />
      </div>
    </div>
  )
}
