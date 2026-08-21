import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { ProductForm } from '@/components/admin/product-form'

export const metadata: Metadata = { title: 'Edit Product — Admin' }

interface EditProductPageProps {
  params: Promise<{ id: string }>
}

export default async function EditProductPage({ params }: EditProductPageProps) {
  const { id } = await params
  const supabase = await createClient()

  const [{ data: product }, { data: categories }] = await Promise.all([
    supabase
      .from('products')
      .select(`*, images:product_images(*)`)
      .eq('id', id)
      .single(),
    supabase.from('categories').select('id, name').eq('is_active', true).order('name'),
  ])

  if (!product) notFound()

  return (
    <div className="max-w-3xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-stone-900">Edit Product</h1>
        <p className="text-stone-500 text-sm mt-1 truncate">{product.name}</p>
      </div>
      <ProductForm product={product} categories={categories || []} />
    </div>
  )
}
