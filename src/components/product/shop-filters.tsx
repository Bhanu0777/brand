'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { useCallback } from 'react'
import { X, SlidersHorizontal } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import type { Category } from '@/types'
import { cn } from '@/utils/cn'

interface ShopFiltersProps {
  categories: Category[]
  className?: string
}

const priceRanges = [
  { label: 'Under ₹500', min: 0, max: 500 },
  { label: '₹500 – ₹1,000', min: 500, max: 1000 },
  { label: '₹1,000 – ₹2,000', min: 1000, max: 2000 },
  { label: 'Above ₹2,000', min: 2000, max: 99999 },
]

export function ShopFilters({ categories, className }: ShopFiltersProps) {
  const router = useRouter()
  const searchParams = useSearchParams()

  const currentCategory = searchParams.get('category') || ''
  const currentMin = Number(searchParams.get('minPrice') || 0)
  const currentMax = Number(searchParams.get('maxPrice') || 0)
  const inStock = searchParams.get('inStock') === 'true'

  const updateParam = useCallback(
    (key: string, value: string | null) => {
      const params = new URLSearchParams(searchParams.toString())
      if (value === null || value === '') {
        params.delete(key)
      } else {
        params.set(key, value)
      }
      params.delete('page')
      router.push(`/shop?${params.toString()}`)
    },
    [router, searchParams]
  )

  const clearAll = () => {
    const params = new URLSearchParams()
    const search = searchParams.get('search')
    if (search) params.set('search', search)
    router.push(`/shop?${params.toString()}`)
  }

  const hasFilters = currentCategory || currentMin || currentMax || inStock

  return (
    <aside className={cn('space-y-6', className)}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 font-semibold text-stone-900">
          <SlidersHorizontal className="h-4 w-4" />
          Filters
        </div>
        {hasFilters && (
          <button
            onClick={clearAll}
            className="text-xs text-amber-700 hover:text-amber-800 flex items-center gap-1"
          >
            <X className="h-3 w-3" /> Clear all
          </button>
        )}
      </div>

      <Separator />

      {/* Categories */}
      <div>
        <h3 className="text-sm font-semibold text-stone-700 mb-3">Category</h3>
        <div className="space-y-2">
          <button
            onClick={() => updateParam('category', null)}
            className={cn(
              'block w-full text-left text-sm px-2 py-1.5 rounded-lg transition-colors',
              !currentCategory
                ? 'bg-amber-100 text-amber-800 font-medium'
                : 'text-stone-600 hover:bg-stone-100'
            )}
          >
            All Categories
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => updateParam('category', cat.slug)}
              className={cn(
                'block w-full text-left text-sm px-2 py-1.5 rounded-lg transition-colors',
                currentCategory === cat.slug
                  ? 'bg-amber-100 text-amber-800 font-medium'
                  : 'text-stone-600 hover:bg-stone-100'
              )}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      <Separator />

      {/* Price Range */}
      <div>
        <h3 className="text-sm font-semibold text-stone-700 mb-3">Price Range</h3>
        <div className="space-y-2">
          {priceRanges.map((range) => {
            const isActive = currentMin === range.min && currentMax === range.max
            return (
              <button
                key={range.label}
                onClick={() => {
                  if (isActive) {
                    updateParam('minPrice', null)
                    updateParam('maxPrice', null)
                  } else {
                    const params = new URLSearchParams(searchParams.toString())
                    params.set('minPrice', String(range.min))
                    params.set('maxPrice', String(range.max))
                    params.delete('page')
                    router.push(`/shop?${params.toString()}`)
                  }
                }}
                className={cn(
                  'block w-full text-left text-sm px-2 py-1.5 rounded-lg transition-colors',
                  isActive
                    ? 'bg-amber-100 text-amber-800 font-medium'
                    : 'text-stone-600 hover:bg-stone-100'
                )}
              >
                {range.label}
              </button>
            )
          })}
        </div>
      </div>

      <Separator />

      {/* Availability */}
      <div>
        <h3 className="text-sm font-semibold text-stone-700 mb-3">Availability</h3>
        <div className="flex items-center gap-2">
          <Checkbox
            id="inStock"
            checked={inStock}
            onCheckedChange={(checked) =>
              updateParam('inStock', checked ? 'true' : null)
            }
          />
          <Label htmlFor="inStock" className="text-sm text-stone-600 cursor-pointer">
            In Stock Only
          </Label>
        </div>
      </div>
    </aside>
  )
}
