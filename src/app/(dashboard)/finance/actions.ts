/* eslint-disable @typescript-eslint/no-explicit-any */
'use server'

import { createProduct } from '@/services/product.service'
import { createTransaction } from '@/services/transaction.service'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'

const productSchema = z.object({
  name: z.string().min(2),
  category: z.string().min(2),
  price: z.coerce.number().min(0),
  stock: z.coerce.number().min(0),
  sku: z.string().optional(),
  outlet_id: z.string().uuid(),
})

const transactionSchema = z.object({
  type: z.enum(['income', 'expense']),
  category: z.string().min(2),
  amount: z.coerce.number().min(0),
  description: z.string(),
  outlet_id: z.string().uuid(),
  date: z.string(),
})

export async function addProduct(formData: FormData) {
  const data = {
    name: formData.get('name') as string,
    category: formData.get('category') as string,
    price: Number(formData.get('price')),
    stock: Number(formData.get('stock')),
    sku: formData.get('sku') as string || undefined,
    outlet_id: formData.get('outlet_id') as string,
  }

  const validated = productSchema.safeParse(data)

  if (!validated.success) {
    return { error: 'Invalid input' }
  }

  try {
    await createProduct(validated.data)
    revalidatePath('/pos')
    return { success: true }
  } catch (error: any) {
    return { error: error.message }
  }
}

export async function addTransaction(formData: FormData) {
  const data = {
    type: formData.get('type') as 'income' | 'expense',
    category: formData.get('category') as string,
    amount: Number(formData.get('amount')),
    description: formData.get('description') as string || '',
    outlet_id: formData.get('outlet_id') as string,
    date: new Date().toISOString().split('T')[0],
  }

  const validated = transactionSchema.safeParse(data)

  if (!validated.success) {
    return { error: 'Invalid input' }
  }

  try {
    await createTransaction(validated.data)
    revalidatePath('/finance')
    return { success: true }
  } catch (error: any) {
    return { error: error.message }
  }
}
