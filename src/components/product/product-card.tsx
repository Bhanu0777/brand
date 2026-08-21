'use client'

import Image from 'next/image'
import Link from 'next/link'
import { ShoppingCart } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { StarRating } from '@/components/shared/star-rating'
import { formatPrice, discountPercent } from '@/utils/format'
import { getStockStatus } from '@/utils/stock'
import { useCart } from '@/hooks/use-cart'
import { toast } from '@/hooks/use-toast'
import type { Product } from '@/types'
import { cn } from '@/utils/cn'

interface ProductCardProps {
  product: Product
  className?: string
}

export function ProductCard({ product, className }: ProductCardProps) {
  const cart = useCart()
  const stockStatus = getStockStatus(product)
  const discount = discountPercent(product.price, product.compare_price ?? 0)
  const primaryImage = product.images?.[0]?.url

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault()
    if (stockStatus === 'OUT_OF_STOCK') return
    cart.addItem(product, 1)
    toast({
      title: 'Added to cart',
      description: `${product.name} has been added to your cart.`,
      variant: 'success',
    })
  }

  return (
    <Link href={`/product/${product.slug}`} className={cn('group block', className)}>
      <div className="bg-white rounded-xl overflow-hidden border border-stone-100 shadow-sm hover:shadow-md transition-shadow duration-200">
        {/* Image */}
        <div className="relative aspect-square overflow-hidden bg-stone-100">
          {primaryImage ? (
            <Image
              src={primaryImage}
              alt={product.images?.[0]?.alt_text || product.name}
              fill
              className="object-cover transition-transform duration-300 group-hover:scale-105"
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              loading="lazy"
            />
          ) : (
            <div className="flex items-center justify-center h-full text-stone-300">
              <svg className="w-16 h-16" fill="currentColor" viewBox="0 0 24 24">
                <path d="M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z" />
              </svg>
            </div>
          )}

          {/* Badges */}
          <div className="absolute top-2 left-2 flex flex-col gap-1">
            {discount > 0 && (
              <Badge variant="destructive" className="text-xs">
                -{discount}%
              </Badge>
            )}
            {stockStatus === 'LOW_STOCK' && (
              <Badge variant="warning" className="text-xs">
                Low Stock
              </Badge>
            )}
            {stockStatus === 'OUT_OF_STOCK' && (
              <Badge variant="secondary" className="text-xs">
                Out of Stock
              </Badge>
            )}
          </div>

          {/* Quick add button */}
          {stockStatus !== 'OUT_OF_STOCK' && (
            <div className="absolute bottom-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
              <button
                onClick={handleAddToCart}
                className="p-2 rounded-lg bg-white shadow-md hover:bg-stone-50 transition-colors"
                aria-label={`Add ${product.name} to cart`}
              >
                <ShoppingCart className="h-4 w-4 text-stone-700" />
              </button>
            </div>
          )}
        </div>

        {/* Info */}
        <div className="p-3 space-y-2">
          {product.category && (
            <p className="text-xs text-stone-400 uppercase tracking-wide">
              {product.category.name}
            </p>
          )}
          <h3 className="text-sm font-semibold text-stone-900 line-clamp-2 leading-snug">
            {product.name}
          </h3>

          {(product.average_rating ?? 0) > 0 && (
            <div className="flex items-center gap-1.5">
              <StarRating rating={product.average_rating ?? 0} size="sm" />
              <span className="text-xs text-stone-400">({product.review_count})</span>
            </div>
          )}

          <div className="flex items-baseline gap-2">
            <span className="text-base font-bold text-stone-900">
              {formatPrice(product.price)}
            </span>
            {product.compare_price && product.compare_price > product.price && (
              <span className="text-sm text-stone-400 line-through">
                {formatPrice(product.compare_price)}
              </span>
            )}
          </div>
        </div>
      </div>
    </Link>
  )
}
