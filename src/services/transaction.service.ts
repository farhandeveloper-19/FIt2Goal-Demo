/* eslint-disable @typescript-eslint/no-explicit-any */
import { createClient } from '@/utils/supabase/server'

export interface Transaction {
  id: string;
  outlet_id: string;
  type: 'income' | 'expense';
  category: string;
  amount: number;
  description: string;
  date: string;
  created_at: string;
}

export async function getTransactions(outletId: string) {
  const supabase = await createClient()
  
  const { data, error } = await supabase
    .from('transactions')
    .select('*, outlets(name)')
    .eq('outlet_id', outletId)
    .order('date', { ascending: false })

  if (error) {
    throw new Error(error.message)
  }

  return data.map((tx: any) => ({
    ...tx,
    outlet_name: tx.outlets?.name
  }))
}

export async function createTransaction(transaction: Omit<Transaction, 'id' | 'created_at'>) {
  const supabase = await createClient()
  
  const { data, error } = await supabase
    .from('transactions')
    .insert([transaction])
    .select()
    .single()

  if (error) {
    throw new Error(error.message)
  }

  return data as Transaction
}

export async function getMonthlyFinancialStats(outletId: string) {
  const supabase = await createClient()
  
  const now = new Date()
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString()
  const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).toISOString()

  const { data, error } = await supabase
    .from('transactions')
    .select('*')
    .eq('outlet_id', outletId)
    .gte('date', startOfMonth)
    .lte('date', endOfMonth)
    .order('date', { ascending: true })

  if (error) {
    throw new Error(error.message)
  }

  // Group by date and sum amounts
  const statsMap = new Map<string, { date: string; income: number; expense: number }>()

  // Initialize map with all days of the month
  const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate()
  for (let i = 1; i <= daysInMonth; i++) {
    const date = new Date(now.getFullYear(), now.getMonth(), i).toISOString().split('T')[0]
    statsMap.set(date, { date, income: 0, expense: 0 })
  }

  data.forEach((tx: Transaction) => {
    // Ensure date is YYYY-MM-DD
    const date = tx.date.split('T')[0]
    
    if (statsMap.has(date)) {
      const entry = statsMap.get(date)!
      if (tx.type === 'income') {
        entry.income += tx.amount
      } else {
        entry.expense += tx.amount
      }
    }
  })

  return Array.from(statsMap.values()).sort((a, b) => a.date.localeCompare(b.date))
}
