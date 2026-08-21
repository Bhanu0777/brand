import type { Metadata } from 'next'
import Link from 'next/link'
import { Plus, Pencil } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { createClient } from '@/lib/supabase/server'
import { CategoryForm } from '@/components/admin/category-form'

export const metadata: Metadata = { title: 'Categories — Admin' }

export default async function AdminCategoriesPage() {
  const supabase = await createClient()

  const { data: categories } = await supabase
    .from('categories')
    .select('*')
    .order('name')

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-stone-900">Categories</h1>
          <p className="text-stone-500 text-sm mt-1">{categories?.length ?? 0} categories total</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Existing categories */}
        <Card>
          <CardHeader>
            <CardTitle>All Categories</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {categories?.length ? (
              <div className="divide-y divide-stone-50">
                {categories.map((cat) => (
                  <div key={cat.id} className="flex items-center justify-between px-4 py-3 hover:bg-stone-50 transition-colors">
                    <div>
                      <p className="font-medium text-stone-900 text-sm">{cat.name}</p>
                      <p className="text-xs text-stone-400 mt-0.5">/{cat.slug}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant={cat.is_active ? 'success' : 'secondary'} className="text-xs">
                        {cat.is_active ? 'Active' : 'Hidden'}
                      </Badge>
                      <Link href={`/admin/categories/${cat.id}`}>
                        <Button variant="ghost" size="icon" className="h-7 w-7" aria-label="Edit category">
                          <Pencil className="h-3.5 w-3.5" />
                        </Button>
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-center text-stone-400 text-sm py-8">No categories yet.</p>
            )}
          </CardContent>
        </Card>

        {/* Add new category form */}
        <div>
          <h2 className="text-lg font-semibold text-stone-900 mb-4 flex items-center gap-2">
            <Plus className="h-4 w-4" /> Add Category
          </h2>
          <CategoryForm />
        </div>
      </div>
    </div>
  )
}
