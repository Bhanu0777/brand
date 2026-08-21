'use client'

import { useTransition, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent } from '@/components/ui/card'
import { toast } from '@/hooks/use-toast'
import { createCategory, updateCategory } from '@/app/admin/products/actions'

interface Category {
  id: string
  name: string
  slug: string
  description: string | null
  is_active: boolean
}

interface CategoryFormProps {
  category?: Category
}

export function CategoryForm({ category }: CategoryFormProps) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [isActive, setIsActive] = useState(category?.is_active ?? true)
  const isEditing = !!category

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)
    formData.set('is_active', String(isActive))

    startTransition(async () => {
      try {
        if (isEditing) {
          await updateCategory(category.id, formData)
        } else {
          await createCategory(formData)
        }
        toast({ title: isEditing ? 'Category updated' : 'Category created', variant: 'success' })
      } catch (err) {
        toast({
          title: 'Error',
          description: err instanceof Error ? err.message : 'Something went wrong',
          variant: 'destructive',
        })
      }
    })
  }

  return (
    <Card>
      <CardContent className="pt-6">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="name">Name *</Label>
            <Input
              id="name"
              name="name"
              defaultValue={category?.name}
              placeholder="e.g. Home & Living"
              required
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              name="description"
              defaultValue={category?.description ?? ''}
              placeholder="Short description of the category"
              rows={3}
            />
          </div>

          {isEditing && (
            <div className="space-y-1.5">
              <Label>Slug</Label>
              <p className="text-sm text-stone-500 font-mono bg-stone-50 px-3 py-2 rounded-lg">
                /{category.slug}
              </p>
              <p className="text-xs text-stone-400">Slug cannot be changed after creation.</p>
            </div>
          )}

          <div className="flex items-center gap-3">
            <button
              type="button"
              role="switch"
              aria-checked={isActive}
              onClick={() => setIsActive((v) => !v)}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-stone-800 focus:ring-offset-2 ${
                isActive ? 'bg-amber-700' : 'bg-stone-300'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-sm transition-transform ${
                  isActive ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
            <span className="text-sm text-stone-700">
              {isActive ? 'Active — visible in store' : 'Hidden from store'}
            </span>
          </div>

          <div className="flex gap-3 pt-2">
            {isEditing && (
              <Button type="button" variant="outline" onClick={() => router.back()} disabled={isPending}>
                Cancel
              </Button>
            )}
            <Button type="submit" variant="amber" disabled={isPending} className="gap-2">
              {isPending ? (
                <><Loader2 className="h-4 w-4 animate-spin" /> {isEditing ? 'Saving…' : 'Creating…'}</>
              ) : (
                isEditing ? 'Save Changes' : 'Create Category'
              )}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
