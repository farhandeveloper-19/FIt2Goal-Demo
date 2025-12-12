/* eslint-disable @typescript-eslint/no-explicit-any */
'use server'

import { createSubscription } from '@/services/billing.service'
import { createPayment, updatePaymentStatus } from '@/services/payment.service'
import { createMidtransTransaction } from '@/lib/midtrans'
import { revalidatePath } from 'next/cache'

export async function createSubscriptionWithPayment(
  outletId: string,
  tierId: string,
  tierName: string,
  billingPeriod: 'monthly' | 'quarterly' | 'yearly',
  amount: number,
  userEmail: string
) {
  try {
    // 1. Create subscription record
    const subscription = await createSubscription({
      outlet_id: outletId,
      tier_id: tierId,
      billing_period: billingPeriod,
    })

    // 2. Create payment transaction
    const payment = await createPayment({
      subscription_id: subscription.id,
      outlet_id: outletId,
      amount: amount,
      payment_gateway: 'midtrans',
      description: `${tierName} - ${billingPeriod} subscription`,
    })

    // 3. Create Midtrans Snap transaction
    const snapTransaction = await createMidtransTransaction({
      orderId: payment.id,
      grossAmount: amount,
      customerDetails: {
        email: userEmail,
      },
      itemDetails: [
        {
          id: tierId,
          name: `${tierName} - ${billingPeriod} subscription`,
          price: amount,
          quantity: 1,
        },
      ],
    })

    // 4. Update payment with Midtrans details
    await updatePaymentStatus(payment.id, 'pending', {
      external_transaction_id: payment.id, // Using our payment ID as order ID
      external_payment_url: snapTransaction.redirect_url,
      gateway_response: snapTransaction as any,
    })

    revalidatePath('/billing')

    return {
      success: true,
      paymentUrl: snapTransaction.redirect_url,
      snapToken: snapTransaction.token,
      subscriptionId: subscription.id,
      paymentId: payment.id,
    }
  } catch (error: any) {
    console.error('Subscription creation error:', error)
    return {
      success: false,
      error: error.message || 'Failed to create subscription',
    }
  }
}
