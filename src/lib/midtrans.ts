/* eslint-disable @typescript-eslint/no-require-imports */
/* eslint-disable @typescript-eslint/no-explicit-any */
import midtransClient from 'midtrans-client'

/**
 * Midtrans Payment Gateway Integration
 * Handles Snap payment creation and transaction verification
 */

// Initialize Midtrans Snap client
const snap = new midtransClient.Snap({
  isProduction: process.env.MIDTRANS_IS_PRODUCTION === 'true',
  serverKey: process.env.MIDTRANS_SERVER_KEY || '',
  clientKey: process.env.MIDTRANS_CLIENT_KEY || '',
})

export interface CreateSnapTransactionParams {
  orderId: string
  grossAmount: number
  customerDetails: {
    email: string
    firstName?: string
  }
  itemDetails: {
    id: string
    name: string
    price: number
    quantity: number
  }[]
}

export interface MidtransSnapResponse {
  token: string
  redirect_url: string
}

export interface MidtransTransaction {
  transaction_id: string
  order_id: string
  gross_amount: string
  payment_type: string
  transaction_time: string
  transaction_status: string
  fraud_status: string
  status_code: string
}

/**
 * Create a Midtrans Snap transaction
 */
export async function createMidtransTransaction(
  params: CreateSnapTransactionParams
): Promise<MidtransSnapResponse> {
  try {
    const parameter = {
      transaction_details: {
        order_id: params.orderId,
        gross_amount: params.grossAmount,
      },
      customer_details: {
        email: params.customerDetails.email,
        first_name: params.customerDetails.firstName || 'Customer',
      },
      item_details: params.itemDetails,
      callbacks: {
        finish: `${process.env.NEXT_PUBLIC_APP_URL}/billing?payment=success`,
        error: `${process.env.NEXT_PUBLIC_APP_URL}/billing?payment=failed`,
        pending: `${process.env.NEXT_PUBLIC_APP_URL}/billing?payment=pending`,
      },
    }

    const transaction = await snap.createTransaction(parameter)
    
    return {
      token: transaction.token,
      redirect_url: transaction.redirect_url,
    }
  } catch (error: any) {
    console.error('Midtrans transaction creation error:', error)
    throw new Error(error.message || 'Failed to create payment transaction')
  }
}

/**
 * Get transaction status from Midtrans
 */
export async function getMidtransTransactionStatus(
  orderId: string
): Promise<MidtransTransaction> {
  try {
    const status = await snap.transaction.status(orderId)
    return status as MidtransTransaction
  } catch (error: any) {
    console.error('Midtrans get transaction status error:', error)
    throw new Error(error.message || 'Failed to get transaction status')
  }
}

/**
 * Verify Midtrans notification signature
 */
export function verifyMidtransSignature(
  orderId: string,
  statusCode: string,
  grossAmount: string,
  serverKey: string,
  signatureKey: string
): boolean {
  const crypto = require('crypto')
  const hash = crypto
    .createHash('sha512')
    .update(orderId + statusCode + grossAmount + serverKey)
    .digest('hex')
  
  return hash === signatureKey
}

/**
 * Map Midtrans status to our payment status
 */
export function mapMidtransStatus(
  transactionStatus: string,
  fraudStatus?: string
): 'pending' | 'processing' | 'succeeded' | 'failed' | 'cancelled' {
  // Handle fraud status first
  if (fraudStatus === 'deny') {
    return 'failed'
  }

  switch (transactionStatus) {
    case 'capture':
    case 'settlement':
      return 'succeeded'
    case 'pending':
      return 'pending'
    case 'deny':
    case 'expire':
    case 'cancel':
      return 'failed'
    default:
      return 'pending'
  }
}
