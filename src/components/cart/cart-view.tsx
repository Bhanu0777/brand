'use client'

'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useState, useEffect } from 'react'
import { Minus, Plus, Trash2, ShoppingBag, ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { useCart } from '@/hooks/use-cart'
import { formatPrice } from '@/utils/format'
import { EmptyState } from '@/components/shared/empty-state'

const SHIPPING_THRESHOLD = 999
const SHIPPING_COST = 99
const TAX_RATE = 0.05

export function CartView() {
  const cart = useCart()
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])

  const items = mounted ? cart.items : []

  const subtotal = cart.subtotal()
  const shippingFree = subtotal >= SHIPPING_THRESHOLD
  const shipping = shippingFree ? 0 : SHIPPING_COST
  const tax = Math.round(subtotal * TAX_RATE)
  const total = subtotal + shipping + tax

  if (items.length === 0) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <EmptyState
          Icon={ShoppingBag}
          title="Your cart is empty"
          message="Looks like you haven't added anything yet."
          actionLabel="Start Shopping"
          actionHref="/shop"
        />
      </div>
    )
  }

  return (
    <div className="bg-[#FDFAF6] min-h-screen">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-stone-900 mb-8">
          Shopping Cart
          <span className="text-base font-normal text-stone-400 ml-2">
            ({cart.itemCount()} item{cart.itemCount() !== 1 ? 's' : ''})
          </span>
        </h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-4">
            {!shippingFree && (
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-sm text-amber-800">
                Add <strong>{formatPrice(SHIPPING_THRESHOLD - subtotal)}</strong> more for free shipping!
              </div>
            )}

            {items.map((item) => (
              <div
                key={item.product_id}
                className="bg-white rounded-xl border border-stone-100 p-4 flex gap-4"
              >
                {/* Image */}
                <Link href={`/product/${item.product.slug}`} className="shrink-0">
                  <div className="relative w-20 h-20 rounded-lg overflow-hidden bg-stone-100">
                    {item.product.images?.[0]?.url ? (
                      <Image
                        src={item.product.images[0].url}
                        alt={item.product.name}
                        fill
                        className="object-cover"
                        sizes="80px"
                      />
                    ) : (
                      <div className="flex items-center justify-center h-full text-stone-300">
                        <ShoppingBag className="h-8 w-8" />
                      </div>
                    )}
                  </div>
                </Link>

                {/* Details */}
                <div className="flex-1 min-w-0">
                  <Link href={`/product/${item.product.slug}`}>
                    <h3 className="font-semibold text-stone-900 hover:text-amber-700 transition-colors line-clamp-2 text-sm">
                      {item.product.name}
                    </h3>
                  </Link>
                  {item.product.category && (
                    <p className="text-xs text-stone-400 mt-0.5">
                      {item.product.category.name}
                    </p>
                  )}
                  <p className="text-xs text-stone-400 mt-0.5">SKU: {item.product.sku}</p>

                  <div className="flex items-center justify-between mt-3 flex-wrap gap-2">
                    {/* Quantity controls */}
                    <div className="flex items-center border border-stone-200 rounded-lg overflow-hidden">
                      <button
                        onClick={() =>
                          cart.updateQuantity(item.product_id, item.quantity - 1)
                        }
                        className="px-2 py-1.5 hover:bg-stone-100 transition-colors"
                        aria-label="Decrease quantity"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="px-3 py-1.5 text-sm font-medium min-w-[2.5rem] text-center">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() =>
                          cart.updateQuantity(
                            item.product_id,
                            Math.min(item.quantity + 1, item.product.stock_quantity)
                          )
                        }
                        className="px-2 py-1.5 hover:bg-stone-100 transition-colors"
                        aria-label="Increase quantity"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    {/* Price + remove */}
                    <div className="flex items-center gap-3">
                      <span className="font-bold text-stone-900 text-sm">
                        {formatPrice(item.product.price * item.quantity)}
                      </span>
                      <button
                        onClick={() => cart.removeItem(item.product_id)}
                        className="p-1.5 rounded-lg hover:bg-red-50 hover:text-red-500 text-stone-400 transition-colors"
                        aria-label={`Remove ${item.product.name}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}

            <Link href="/shop">
              <Button variant="ghost" className="gap-2 text-stone-600">
                ← Continue Shopping
              </Button>
            </Link>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl border border-stone-100 p-6 sticky top-24">
              <h2 className="text-lg font-semibold text-stone-900 mb-5">Order Summary</h2>

              <div className="space-y-3 text-sm">
                <div className="flex justify-between text-stone-600">
                  <span>Subtotal ({cart.itemCount()} items)</span>
                  <span>{formatPrice(subtotal)}</span>
                </div>
                <div className="flex justify-between text-stone-600">
                  <span>Shipping</span>
                  <span className={shippingFree ? 'text-green-600 font-medium' : ''}>
                    {shippingFree ? 'FREE' : formatPrice(shipping)}
                  </span>
                </div>
                <div className="flex justify-between text-stone-600">
                  <span>Tax (5%)</span>
                  <span>{formatPrice(tax)}</span>
                </div>
                <Separator className="my-2" />
                <div className="flex justify-between text-base font-bold text-stone-900">
                  <span>Total</span>
                  <span>{formatPrice(total)}</span>
                </div>
              </div>

              <Link href="/checkout" className="block mt-6">
                <Button variant="amber" size="lg" className="w-full gap-2">
                  Proceed to Checkout
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>

              <div className="mt-4 flex items-center justify-center gap-2 text-xs text-stone-400">
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
                Secure checkout — powered by Razorpay
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
