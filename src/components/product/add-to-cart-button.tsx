'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { ShoppingCart, Zap, Minus, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useCart } from '@/hooks/use-cart'
import { toast } from '@/hooks/use-toast'
import type { Product } from '@/types'
import { getStockStatus } from '@/utils/stock'

interface AddToCartButtonProps {
  product: Product
}

export function AddToCartButton({ product }: AddToCartButtonProps) {
  const [quantity, setQuantity] = useState(1)
  const cart = useCart()
  const router = useRouter()
  const stockStatus = getStockStatus(product)
  const isOutOfStock = stockStatus === 'OUT_OF_STOCK'

  const handleAddToCart = () => {
    cart.addItem(product, quantity)
    toast({
      title: 'Added to cart',
      description: `${quantity}× ${product.name} added to your cart.`,
      variant: 'success',
    })
  }

  const handleBuyNow = () => {
    cart.addItem(product, quantity)
    router.push('/cart')
  }

  return (
    <div className="space-y-4">
      {/* Quantity Selector */}
      {!isOutOfStock && (
        <div className="flex items-center gap-4">
          <span className="text-sm font-medium text-stone-700">Quantity</span>
          <div className="flex items-center border border-stone-200 rounded-lg overflow-hidden">
            <button
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              className="px-3 py-2 hover:bg-stone-100 transition-colors"
              aria-label="Decrease quantity"
            >
              <Minus className="h-4 w-4" />
            </button>
            <span className="px-4 py-2 text-sm font-medium min-w-[3rem] text-center">
              {quantity}
            </span>
            <button
              onClick={() =>
                setQuantity((q) => Math.min(q + 1, product.stock_quantity))
              }
              className="px-3 py-2 hover:bg-stone-100 transition-colors"
              aria-label="Increase quantity"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>
          <span className="text-xs text-stone-400">
            {product.stock_quantity} available
          </span>
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row gap-3">
        <Button
          onClick={handleAddToCart}
          disabled={isOutOfStock}
          className="flex-1 gap-2"
          size="lg"
          variant="outline"
        >
          <ShoppingCart className="h-5 w-5" />
          {isOutOfStock ? 'Out of Stock' : 'Add to Cart'}
        </Button>
        <Button
          onClick={handleBuyNow}
          disabled={isOutOfStock}
          className="flex-1 gap-2"
          size="lg"
          variant="amber"
        >
          <Zap className="h-5 w-5" />
          Buy Now
        </Button>
      </div>
    </div>
  )
}
