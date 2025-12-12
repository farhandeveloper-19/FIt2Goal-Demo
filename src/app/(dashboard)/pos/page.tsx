import { cookies } from 'next/headers'
import { getProducts } from '@/services/product.service'
import { getOutlets } from '@/services/outlet.service'
import POSClient from '@/components/features/pos-client'

export default async function POSPage() {
  const cookieStore = await cookies()
  const outletId = cookieStore.get('selected_outlet_id')?.value

  if (!outletId) return <div>Please select an outlet</div>

  const products = await getProducts(outletId)
  const outlets = await getOutlets()

  return (
    <POSClient 
      outletId={outletId} 
      initialProducts={products} 
      outlets={outlets} 
    />
  )
}
