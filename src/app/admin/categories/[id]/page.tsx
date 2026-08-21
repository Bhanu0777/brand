import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { CategoryForm } from '@/components/admin/category-form'

export const metadata: Metadata = { title: 'Edit Category — Admin' }

interface Props { params: Promise<{ id: string }> }

export default async function EditCategoryPage({ params }: Props) {
  const { id } = await params
  const supabase = await createClient()

  const { data: category } = await supabase
    .from('categories')
    .select('*')
    .eq('id', id)
    .single()

  if (!category) notFound()

  return (
    <div className="max-w-xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-stone-900">Edit Category</h1>
        <p className="text-stone-500 text-sm mt-1">{category.name}</p>
      </div>
      <CategoryForm category={category} />
    </div>
  )
}
