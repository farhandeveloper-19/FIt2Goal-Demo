/* eslint-disable @typescript-eslint/no-explicit-any */
import { createClient } from '@/utils/supabase/server'

export interface Product {
  id: string;
  outlet_id: string;
  name: string;
  category: string;
  price: number;
  stock: number;
  sku?: string;
  created_at: string;
}

export async function getProducts(outletId: string) {
  const supabase = await createClient()
  
  const { data, error } = await supabase
    .from('products')
    .select('*, outlets(name)')
    .eq('outlet_id', outletId)
    .order('name', { ascending: true })

  if (error) {
    throw new Error(error.message)
  }

  return data.map((product: any) => ({
    ...product,
    outlet_name: product.outlets?.name
  }))
}

export async function createProduct(product: Omit<Product, 'id' | 'created_at'>) {
  const supabase = await createClient()
  
  const { data, error } = await supabase
    .from('products')
    .insert([product])
    .select()
    .single()

  if (error) {
    throw new Error(error.message)
  }

  return data as Product
}
