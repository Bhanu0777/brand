import type { Metadata } from 'next'
import { createClient } from '@/lib/supabase/server'
import { ProductForm } from '@/components/admin/product-form'

export const metadata: Metadata = { title: 'Add Product — Admin' }

export default async function NewProductPage() {
  const supabase = await createClient()
  const { data: categories } = await supabase
    .from('categories')
    .select('id, name')
    .eq('is_active', true)
    .order('name')

  return (
    <div className="max-w-3xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-stone-900">Add Product</h1>
        <p className="text-stone-500 text-sm mt-1">Create a new product listing</p>
      </div>
      <ProductForm categories={categories || []} />
    </div>
  )
}
