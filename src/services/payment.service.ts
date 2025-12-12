/* eslint-disable @typescript-eslint/no-explicit-any */
import { createClient } from '@/utils/supabase/server'
import { 
  PaymentTransaction, 
  PaymentWithDetails,
  CreatePaymentInput 
} from '@/models/subscription.types'

/**
 * Create a new payment transaction
 */
export async function createPayment(input: CreatePaymentInput): Promise<PaymentTransaction> {
  const supabase = await createClient()
  
  const { data, error } = await supabase
    .from('payment_transactions')
    .insert({
      subscription_id: input.subscription_id,
      outlet_id: input.outlet_id,
      amount: input.amount,
      currency: 'IDR',
      payment_gateway: input.payment_gateway,
      status: 'pending',
      description: input.description || null
    })
    .select()
    .single()

  if (error) {
    throw new Error(error.message)
  }

  return data as PaymentTransaction
}

/**
 * Update payment transaction status
 */
export async function updatePaymentStatus(
  transactionId: string,
  status: PaymentTransaction['status'],
  additionalData?: {
    external_transaction_id?: string
    external_payment_url?: string
    gateway_response?: Record<string, any>
    paid_at?: string
    failed_at?: string
  }
): Promise<PaymentTransaction> {
  const supabase = await createClient()
  
  const updateData: any = { status }
  
  if (additionalData) {
    if (additionalData.external_transaction_id) {
      updateData.external_transaction_id = additionalData.external_transaction_id
    }
    if (additionalData.external_payment_url) {
      updateData.external_payment_url = additionalData.external_payment_url
    }
    if (additionalData.gateway_response) {
      updateData.gateway_response = additionalData.gateway_response
    }
    if (additionalData.paid_at) {
      updateData.paid_at = additionalData.paid_at
    }
    if (additionalData.failed_at) {
      updateData.failed_at = additionalData.failed_at
    }
  }

  const { data, error } = await supabase
    .from('payment_transactions')
    .update(updateData)
    .eq('id', transactionId)
    .select()
    .single()

  if (error) {
    throw new Error(error.message)
  }

  return data as PaymentTransaction
}

/**
 * Get payment transaction by ID
 */
export async function getPaymentById(transactionId: string): Promise<PaymentTransaction> {
  const supabase = await createClient()
  
  const { data, error } = await supabase
    .from('payment_transactions')
    .select('*')
    .eq('id', transactionId)
    .single()

  if (error) {
    throw new Error(error.message)
  }

  return data as PaymentTransaction
}

/**
 * Get payment transaction by external ID (from payment gateway)
 */
export async function getPaymentByExternalId(externalId: string): Promise<PaymentTransaction | null> {
  const supabase = await createClient()
  
  const { data, error } = await supabase
    .from('payment_transactions')
    .select('*')
    .eq('external_transaction_id', externalId)
    .single()

  if (error) {
    if (error.code === 'PGRST116') {
      return null
    }
    throw new Error(error.message)
  }

  return data as PaymentTransaction
}

/**
 * Get payment history for an outlet
 */
export async function getPaymentHistory(outletId: string): Promise<PaymentWithDetails[]> {
  const supabase = await createClient()
  
  const { data, error } = await supabase
    .from('payment_transactions')
    .select(`
      *,
      subscription:outlet_subscriptions(*)
    `)
    .eq('outlet_id', outletId)
    .order('created_at', { ascending: false })

  if (error) {
    throw new Error(error.message)
  }

  return data as PaymentWithDetails[]
}

/**
 * Get payment history for a subscription
 */
export async function getSubscriptionPayments(subscriptionId: string): Promise<PaymentTransaction[]> {
  const supabase = await createClient()
  
  const { data, error } = await supabase
    .from('payment_transactions')
    .select('*')
    .eq('subscription_id', subscriptionId)
    .order('created_at', { ascending: false })

  if (error) {
    throw new Error(error.message)
  }

  return data as PaymentTransaction[]
}

/**
 * Get pending payments for an outlet
 */
export async function getPendingPayments(outletId: string): Promise<PaymentTransaction[]> {
  const supabase = await createClient()
  
  const { data, error } = await supabase
    .from('payment_transactions')
    .select('*')
    .eq('outlet_id', outletId)
    .eq('status', 'pending')
    .order('created_at', { ascending: false })

  if (error) {
    throw new Error(error.message)
  }

  return data as PaymentTransaction[]
}
