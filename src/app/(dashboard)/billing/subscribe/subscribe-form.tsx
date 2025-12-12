/* eslint-disable @typescript-eslint/no-explicit-any */
'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { SubscriptionTier, OutletSubscription } from '@/models/subscription.types'
import { AlertCircle } from 'lucide-react'

interface SubscribeFormProps {
  tier: SubscriptionTier
  outletId: string
  currentSubscription: OutletSubscription | null
}

export function SubscribeForm({ tier, outletId, currentSubscription }: SubscribeFormProps) {
  const [billingPeriod, setBillingPeriod] = useState<'monthly' | 'quarterly' | 'yearly'>('monthly')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(price)
  }

  const getPrice = () => {
    switch (billingPeriod) {
      case 'monthly':
        return tier.monthly_price
      case 'quarterly':
        return tier.quarterly_price || tier.monthly_price * 3
      case 'yearly':
        return tier.yearly_price || tier.monthly_price * 12
    }
  }

  const handleSubscribe = async () => {
    setIsLoading(true)
    setError(null)

    try {
      // Get user email from auth
      const response = await fetch('/api/auth/user')
      const { email } = await response.json()

      if (!email) {
        throw new Error('User email not found')
      }

      // Create subscription with payment
      const { createSubscriptionWithPayment } = await import('./actions')
      const result = await createSubscriptionWithPayment(
        outletId,
        tier.id,
        tier.name,
        billingPeriod,
        getPrice(),
        email
      )

      if (!result.success) {
        throw new Error(result.error)
      }

      // Redirect to Midtrans payment page
      if (result.paymentUrl) {
        window.location.href = result.paymentUrl
      }
    } catch (err: any) {
      setError(err.message || 'Failed to process subscription')
      setIsLoading(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Choose Billing Period</CardTitle>
        <CardDescription>Select how often you want to be billed</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {currentSubscription && (
          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              You currently have an active {currentSubscription.status} subscription. 
              Subscribing to a new plan will replace your current subscription.
            </AlertDescription>
          </Alert>
        )}

        <RadioGroup value={billingPeriod} onValueChange={(value: any) => setBillingPeriod(value)}>
          <div className="flex items-center space-x-2 border rounded-lg p-4 cursor-pointer hover:bg-accent">
            <RadioGroupItem value="monthly" id="monthly" />
            <Label htmlFor="monthly" className="flex-1 cursor-pointer">
              <div className="flex justify-between items-center">
                <div>
                  <p className="font-medium">Monthly</p>
                  <p className="text-sm text-muted-foreground">Billed every month</p>
                </div>
                <p className="font-semibold">{formatPrice(tier.monthly_price)}</p>
              </div>
            </Label>
          </div>

          {tier.quarterly_price && (
            <div className="flex items-center space-x-2 border rounded-lg p-4 cursor-pointer hover:bg-accent">
              <RadioGroupItem value="quarterly" id="quarterly" />
              <Label htmlFor="quarterly" className="flex-1 cursor-pointer">
                <div className="flex justify-between items-center">
                  <div>
                    <p className="font-medium">Quarterly</p>
                    <p className="text-sm text-muted-foreground">Billed every 3 months • Save 10%</p>
                  </div>
                  <p className="font-semibold">{formatPrice(tier.quarterly_price)}</p>
                </div>
              </Label>
            </div>
          )}

          {tier.yearly_price && (
            <div className="flex items-center space-x-2 border rounded-lg p-4 cursor-pointer hover:bg-accent">
              <RadioGroupItem value="yearly" id="yearly" />
              <Label htmlFor="yearly" className="flex-1 cursor-pointer">
                <div className="flex justify-between items-center">
                  <div>
                    <p className="font-medium">Yearly</p>
                    <p className="text-sm text-muted-foreground">Billed annually • Save 20%</p>
                  </div>
                  <p className="font-semibold">{formatPrice(tier.yearly_price)}</p>
                </div>
              </Label>
            </div>
          )}
        </RadioGroup>

        {error && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}
      </CardContent>
      <CardFooter className="flex flex-col gap-4">
        <div className="w-full border-t pt-4">
          <div className="flex justify-between items-center mb-4">
            <span className="font-medium">Total</span>
            <span className="text-2xl font-bold">{formatPrice(getPrice())}</span>
          </div>
          <Button 
            className="w-full" 
            size="lg"
            onClick={handleSubscribe}
            disabled={isLoading}
          >
            {isLoading ? 'Processing...' : 'Continue to Payment'}
          </Button>
        </div>
        <p className="text-xs text-center text-muted-foreground">
          By subscribing, you agree to our terms of service and privacy policy.
          You can cancel anytime.
        </p>
      </CardFooter>
    </Card>
  )
}
