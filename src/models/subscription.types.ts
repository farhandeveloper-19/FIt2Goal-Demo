/* eslint-disable @typescript-eslint/no-explicit-any */
// Subscription System Types
// Types for managing outlet subscriptions and payments

export type SubscriptionTierType = 'starter' | 'ekonomis' | 'ideal' | 'bisnis'
export type BillingPeriod = 'monthly' | 'quarterly' | 'yearly'
export type SubscriptionStatus = 'trial' | 'active' | 'past_due' | 'cancelled' | 'expired'
export type PaymentStatus = 'pending' | 'processing' | 'succeeded' | 'failed' | 'refunded' | 'cancelled'
export type PaymentMethod = 'credit_card' | 'bank_transfer' | 'e_wallet' | 'qris' | 'virtual_account' | 'other'

export interface SubscriptionTier {
  id: string
  name: string
  tier_type: SubscriptionTierType
  description: string | null
  monthly_price: number
  quarterly_price: number | null
  yearly_price: number | null
  max_members: number | null
  max_staff: number | null
  max_trainers: number | null
  features: string[]
  is_active: boolean
  sort_order: number
  created_at: string
  updated_at: string
}

export interface OutletSubscription {
  id: string
  outlet_id: string
  tier_id: string
  status: SubscriptionStatus
  billing_period: BillingPeriod
  trial_ends_at: string | null
  current_period_start: string
  current_period_end: string
  cancelled_at: string | null
  auto_renew: boolean
  payment_gateway: string | null
  external_subscription_id: string | null
  created_at: string
  updated_at: string
}

export interface PaymentTransaction {
  id: string
  subscription_id: string
  outlet_id: string
  amount: number
  currency: string
  payment_method: PaymentMethod | null
  status: PaymentStatus
  payment_gateway: string
  external_transaction_id: string | null
  external_payment_url: string | null
  gateway_response: Record<string, any> | null
  paid_at: string | null
  failed_at: string | null
  refunded_at: string | null
  description: string | null
  metadata: Record<string, any>
  created_at: string
  updated_at: string
}

// Extended types with joined data
export interface SubscriptionWithTier extends OutletSubscription {
  tier: SubscriptionTier
}

export interface PaymentWithDetails extends PaymentTransaction {
  subscription: OutletSubscription
}

// Helper types for creating subscriptions
export interface CreateSubscriptionInput {
  outlet_id: string
  tier_id: string
  billing_period: BillingPeriod
}

export interface CreatePaymentInput {
  subscription_id: string
  outlet_id: string
  amount: number
  payment_gateway: 'xendit' | 'midtrans'
  description?: string
}

// Subscription status check result
export interface SubscriptionStatusCheck {
  is_active: boolean
  status: SubscriptionStatus
  expires_at: string
  tier_name: string
}
