'use client'

import { useTransition, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Loader2, Upload, X, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { toast } from '@/hooks/use-toast'
import { createProduct, updateProduct } from '@/app/admin/products/actions'
import type { Product } from '@/types'

interface Category { id: string; name: string }

interface ProductFormProps {
  product?: Product & { images?: Array<{ id: string; url: string; alt_text: string | null; sort_order: number }> }
  categories: Category[]
}

export function ProductForm({ product, categories }: ProductFormProps) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [isActive, setIsActive] = useState(product?.is_active ?? true)
  const [categoryId, setCategoryId] = useState(product?.category_id ?? '')
  const [imageUrls, setImageUrls] = useState<string[]>(
    product?.images?.sort((a, b) => a.sort_order - b.sort_order).map((i) => i.url) ?? []
  )
  const [newImageUrl, setNewImageUrl] = useState('')

  const isEditing = !!product

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)
    formData.set('is_active', String(isActive))
    if (categoryId) formData.set('category_id', categoryId)
    else formData.delete('category_id')

    startTransition(async () => {
      try {
        if (isEditing) {
          await updateProduct(product.id, formData)
        } else {
          await createProduct(formData)
        }
        toast({
          title: isEditing ? 'Product updated' : 'Product created',
          variant: 'success',
        })
      } catch (err) {
        toast({
          title: 'Error',
          description: err instanceof Error ? err.message : 'Something went wrong',
          variant: 'destructive',
        })
      }
    })
  }

  function addImageUrl() {
    if (!newImageUrl.trim()) return
    setImageUrls((prev) => [...prev, newImageUrl.trim()])
    setNewImageUrl('')
  }

  function removeImageUrl(idx: number) {
    setImageUrls((prev) => prev.filter((_, i) => i !== idx))
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Basic Info */}
      <Card>
        <CardHeader>
          <CardTitle>Basic Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="name">Product Name *</Label>
            <Input
              id="name"
              name="name"
              defaultValue={product?.name}
              placeholder="e.g. Wooden Serving Tray"
              required
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              name="description"
              defaultValue={product?.description ?? ''}
              placeholder="Describe the product in detail..."
              rows={4}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="category_id">Category</Label>
              <Select value={categoryId} onValueChange={setCategoryId}>
                <SelectTrigger id="category_id">
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">No category</SelectItem>
                  {categories.map((cat) => (
                    <SelectItem key={cat.id} value={cat.id}>
                      {cat.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="sku">SKU *</Label>
              <Input
                id="sku"
                name="sku"
                defaultValue={product?.sku}
                placeholder="e.g. HG-WST-001"
                required
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Pricing */}
      <Card>
        <CardHeader>
          <CardTitle>Pricing</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label htmlFor="price">Price (₹) *</Label>
            <Input
              id="price"
              name="price"
              type="number"
              step="0.01"
              min="0"
              defaultValue={product?.price}
              placeholder="0.00"
              required
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="compare_price">Compare-at Price (₹)</Label>
            <Input
              id="compare_price"
              name="compare_price"
              type="number"
              step="0.01"
              min="0"
              defaultValue={product?.compare_price ?? ''}
              placeholder="Original price (for strikethrough)"
            />
          </div>
        </CardContent>
      </Card>

      {/* Inventory */}
      <Card>
        <CardHeader>
          <CardTitle>Inventory</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label htmlFor="stock_quantity">Stock Quantity *</Label>
            <Input
              id="stock_quantity"
              name="stock_quantity"
              type="number"
              min="0"
              defaultValue={product?.stock_quantity ?? 0}
              required
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="low_stock_threshold">Low Stock Alert</Label>
            <Input
              id="low_stock_threshold"
              name="low_stock_threshold"
              type="number"
              min="0"
              defaultValue={product?.low_stock_threshold ?? 5}
            />
            <p className="text-xs text-stone-400">Alert when stock falls below this number</p>
          </div>
        </CardContent>
      </Card>

      {/* Product Details */}
      <Card>
        <CardHeader>
          <CardTitle>Product Details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="materials">Materials</Label>
              <Input
                id="materials"
                name="materials"
                defaultValue={product?.materials ?? ''}
                placeholder="e.g. Mango Wood, Natural Oil"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="dimensions">Dimensions</Label>
              <Input
                id="dimensions"
                name="dimensions"
                defaultValue={product?.dimensions ?? ''}
                placeholder="e.g. 30cm × 20cm × 3cm"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="weight">Weight</Label>
              <Input
                id="weight"
                name="weight"
                defaultValue={product?.weight ?? ''}
                placeholder="e.g. 450g"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="care_instructions">Care Instructions</Label>
              <Input
                id="care_instructions"
                name="care_instructions"
                defaultValue={product?.care_instructions ?? ''}
                placeholder="e.g. Wipe with damp cloth"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Images */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Upload className="h-4 w-4" />
            Product Images
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-stone-500">
            Paste Supabase Storage URLs for product images. Upload via Supabase Storage dashboard then paste the public URL here.
          </p>

          {/* Existing images */}
          {imageUrls.length > 0 && (
            <div className="space-y-2">
              {imageUrls.map((url, idx) => (
                <div key={idx} className="flex items-center gap-3 p-2 bg-stone-50 rounded-lg">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={url}
                    alt={`Product image ${idx + 1}`}
                    className="w-12 h-12 object-cover rounded-md bg-stone-200"
                    onError={(e) => { (e.target as HTMLImageElement).src = '' }}
                  />
                  <span className="flex-1 text-xs text-stone-500 truncate">{url}</span>
                  <button
                    type="button"
                    onClick={() => removeImageUrl(idx)}
                    className="p-1 hover:text-red-500 text-stone-400 transition-colors"
                    aria-label="Remove image"
                  >
                    <X className="h-4 w-4" />
                  </button>
                  {/* Hidden inputs so values go in FormData */}
                  <input type="hidden" name="image_urls" value={url} />
                </div>
              ))}
            </div>
          )}

          {/* Add image URL */}
          <div className="flex gap-2">
            <Input
              value={newImageUrl}
              onChange={(e) => setNewImageUrl(e.target.value)}
              placeholder="https://your-project.supabase.co/storage/v1/object/public/product-images/..."
              onKeyDown={(e) => {
                if (e.key === 'Enter') { e.preventDefault(); addImageUrl() }
              }}
            />
            <Button type="button" variant="outline" onClick={addImageUrl} className="shrink-0 gap-1">
              <Plus className="h-4 w-4" /> Add
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Status */}
      <Card>
        <CardHeader>
          <CardTitle>Visibility</CardTitle>
        </CardHeader>
        <CardContent>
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
            <span className="text-sm font-medium text-stone-700">
              {isActive ? 'Published — visible in store' : 'Archived — hidden from store'}
            </span>
          </div>
        </CardContent>
      </Card>

      {/* Actions */}
      <div className="flex gap-3">
        <Button
          type="button"
          variant="outline"
          onClick={() => router.back()}
          disabled={isPending}
        >
          Cancel
        </Button>
        <Button type="submit" variant="amber" disabled={isPending} className="gap-2">
          {isPending ? (
            <><Loader2 className="h-4 w-4 animate-spin" /> {isEditing ? 'Saving…' : 'Creating…'}</>
          ) : (
            isEditing ? 'Save Changes' : 'Create Product'
          )}
        </Button>
      </div>
    </form>
  )
}
