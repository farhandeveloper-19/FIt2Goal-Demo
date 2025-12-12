'use client'

import { useState } from 'react'
import { Product } from '@/services/product.service'
import { Outlet } from '@/models/types'
import { addTransaction, addProduct } from '@/app/(dashboard)/finance/actions'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Plus, ShoppingCart, Trash2 } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"

interface POSClientProps {
  outletId: string
  initialProducts: Product[]
  outlets: Outlet[] // Kept if we want to show outlet name, though selection is fixed
}

export default function POSClient({ outletId, initialProducts, outlets }: POSClientProps) {
  const [products] = useState<Product[]>(initialProducts)
  const [cart, setCart] = useState<{ product: Product; quantity: number }[]>([])

  const addToCart = (product: Product) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.product.id === product.id)
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        )
      }
      return [...prev, { product, quantity: 1 }]
    })
  }

  const removeFromCart = (productId: string) => {
    setCart((prev) => prev.filter((item) => item.product.id !== productId))
  }

  const totalAmount = cart.reduce(
    (acc, item) => acc + item.product.price * item.quantity,
    0
  )

  const handleCheckout = async () => {
    if (!outletId) return

    const description = cart
      .map((item) => `${item.product.name} x${item.quantity}`)
      .join(', ')

    const formData = new FormData()
    formData.append('type', 'income')
    formData.append('category', 'Sales')
    formData.append('amount', totalAmount.toString())
    formData.append('description', description)
    formData.append('outlet_id', outletId)

    await addTransaction(formData)
    setCart([])
    alert('Transaction completed!')
  }

  const [searchQuery, setSearchQuery] = useState('')

  // Filter products based on search query (Name or SKU)
  const filteredProducts = products.filter(product => 
    product.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    (product.sku && product.sku.toLowerCase().includes(searchQuery.toLowerCase()))
  )

  // Handle barcode scan (Enter key in search input)
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      // Exact SKU match for barcode scanner
      const exactMatch = products.find(p => p.sku === searchQuery || p.sku === searchQuery.trim())
      
      if (exactMatch) {
        addToCart(exactMatch)
        setSearchQuery('') // Clear after scan
      }
    }
  }

  return (
    <div className="flex h-[calc(100vh-8rem)] gap-4">
      <div className="flex-1 overflow-y-auto pr-2">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-3xl font-bold tracking-tight">POS</h2>
          <div className="flex gap-2">
             <Dialog>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="mr-2 h-4 w-4" /> Tambah Product
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Tambah Produk</DialogTitle>
                </DialogHeader>
                <form action={async (formData) => {
                    await addProduct(formData)
                    window.location.reload()
                }}>
                  <div className="grid gap-4 py-4">
                    <div className="grid grid-cols-4 items-center gap-4">
                      <Label htmlFor="name" className="text-right">Nama</Label>
                      <Input id="name" name="name" className="col-span-3" required />
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                      <Label htmlFor="sku" className="text-right">SKU</Label>
                      <Input id="sku" name="sku" className="col-span-3" placeholder="Optional" />
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                      <Label htmlFor="category" className="text-right">Kategori</Label>
                      <Input id="category" name="category" className="col-span-3" required />
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                      <Label htmlFor="price" className="text-right">Harga</Label>
                      <Input id="price" name="price" type="number" className="col-span-3" required />
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                      <Label htmlFor="stock" className="text-right">Stok</Label>
                      <Input id="stock" name="stock" type="number" className="col-span-3" required />
                    </div>
                    <input type="hidden" name="outlet_id" value={outletId} />
                  </div>
                  <DialogFooter>
                    <Button type="submit">Simpan</Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        <div className="mb-6">
          <Input 
            placeholder="Search by Name or Scan Barcode (SKU)..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            className="max-w-md"
            autoFocus
          />
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {filteredProducts.map((product) => (
            <Card key={product.id} className="cursor-pointer hover:border-primary transition-colors" onClick={() => addToCart(product)}>
              <CardHeader className="p-4">
                <CardTitle className="text-sm font-medium truncate" title={product.name}>{product.name}</CardTitle>
              </CardHeader>
              <CardContent className="p-4 pt-0">
                <div className="text-2xl font-bold">{product.price.toLocaleString('id-ID', { style: 'currency', currency: 'IDR' })}</div>
                <div className="flex justify-between items-center mt-1">
                   <p className="text-xs text-muted-foreground">{product.category}</p>
                   {product.sku && <span className="text-[10px] text-gray-400 font-mono">{product.sku}</span>}
                </div>
              </CardContent>
            </Card>
          ))}
          {filteredProducts.length === 0 && (
             <div className="col-span-full text-center py-10 text-muted-foreground">
               Tidak ada produk yang ditemukan.
             </div>
          )}
        </div>
      </div>

      <div className="w-80 bg-background border rounded-lg flex flex-col">
        <div className="p-4 border-b">
          <h3 className="font-semibold flex items-center">
            <ShoppingCart className="mr-2 h-4 w-4" /> Keranjang
          </h3>
        </div>
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {cart.map((item) => (
            <div key={item.product.id} className="flex items-center justify-between">
              <div>
                <p className="font-medium text-sm">{item.product.name}</p>
                <p className="text-xs text-muted-foreground">
                  {item.product.price.toLocaleString('id-ID', { style: 'currency', currency: 'IDR' })} x {item.quantity}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-sm">
                  {item.product.price * item.quantity}
                </span>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-6 w-6 text-red-500"
                  onClick={() => removeFromCart(item.product.id)}
                >
                  <Trash2 className="h-3 w-3" />
                </Button>
              </div>
            </div>
          ))}
          {cart.length === 0 && (
            <div className="text-center text-muted-foreground py-10">
              Keranjang kosong
            </div>
          )}
        </div>
        <div className="p-4 border-t bg-muted/50">
          <div className="flex justify-between mb-4">
            <span className="font-semibold">Total</span>
            <span className="font-bold text-xl">{totalAmount.toLocaleString('id-ID', { style: 'currency', currency: 'IDR' })}</span>
          </div>
          <Button className="w-full" size="lg" disabled={cart.length === 0} onClick={handleCheckout}>
            Proses
          </Button>
        </div>
      </div>
    </div>
  )
}
