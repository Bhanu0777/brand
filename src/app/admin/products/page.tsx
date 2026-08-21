import type { Metadata } from 'next'
import Link from 'next/link'
import Image from 'next/image'
import { Plus, Pencil, Archive } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { createClient } from '@/lib/supabase/server'
import { formatPrice } from '@/utils/format'
import { toggleProductActive } from './actions'
import type { Product } from '@/types'

export const metadata: Metadata = { title: 'Products — Admin' }

export default async function AdminProductsPage() {
  const supabase = await createClient()

  const { data: products } = await supabase
    .from('products')
    .select(`*, category:categories(name), images:product_images(url, sort_order)`)
    .order('created_at', { ascending: false })

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-stone-900">Products</h1>
          <p className="text-stone-500 text-sm mt-1">{products?.length || 0} products total</p>
        </div>
        <Link href="/admin/products/new">
          <Button variant="amber" className="gap-2">
            <Plus className="h-4 w-4" /> Add Product
          </Button>
        </Link>
      </div>

      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-stone-50 border-b border-stone-100">
                <tr className="text-stone-500 text-left">
                  <th className="px-4 py-3 font-medium">Product</th>
                  <th className="px-4 py-3 font-medium">Category</th>
                  <th className="px-4 py-3 font-medium">Price</th>
                  <th className="px-4 py-3 font-medium">Stock</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-50">
                {products?.map((product: Product) => {
                  const img = (product.images as Array<{url: string; sort_order: number}>)?.sort((a, b) => a.sort_order - b.sort_order)[0]
                  return (
                    <tr key={product.id} className="hover:bg-stone-50 transition-colors">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="relative w-10 h-10 rounded-lg overflow-hidden bg-stone-100 shrink-0">
                            {img?.url && (
                              <Image src={img.url} alt={product.name} fill className="object-cover" sizes="40px" />
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="font-medium text-stone-900 truncate max-w-[200px]">{product.name}</p>
                            <p className="text-xs text-stone-400">{product.sku}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-stone-600">
                        {(product.category as {name: string} | null)?.name || '—'}
                      </td>
                      <td className="px-4 py-3 font-medium">{formatPrice(product.price)}</td>
                      <td className="px-4 py-3">
                        <span className={
                          product.stock_quantity <= 0 ? 'text-red-600' :
                          product.stock_quantity <= product.low_stock_threshold ? 'text-amber-600' : 'text-green-600'
                        }>
                          {product.stock_quantity}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant={product.is_active ? 'success' : 'secondary'}>
                          {product.is_active ? 'Active' : 'Archived'}
                        </Badge>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <Link href={`/admin/products/${product.id}`}>
                            <Button variant="ghost" size="icon" className="h-8 w-8" aria-label="Edit">
                              <Pencil className="h-3.5 w-3.5" />
                            </Button>
                          </Link>
                          <ArchiveButton productId={product.id} isActive={product.is_active} />
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
            {!products?.length && (
              <div className="text-center py-12 text-stone-400">
                <p>No products yet.</p>
                <Link href="/admin/products/new" className="text-amber-700 hover:underline text-sm mt-2 block">
                  Add your first product
                </Link>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

function ArchiveButton({ productId, isActive }: { productId: string; isActive: boolean }) {
  const action = toggleProductActive.bind(null, productId, isActive)
  return (
    <form action={action}>
      <Button
        type="submit"
        variant="ghost"
        size="icon"
        className="h-8 w-8 text-stone-400 hover:text-stone-600"
        aria-label={isActive ? 'Archive product' : 'Restore product'}
        title={isActive ? 'Archive' : 'Restore'}
      >
        <Archive className="h-3.5 w-3.5" />
      </Button>
    </form>
  )
}
