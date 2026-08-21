import type { Metadata } from 'next'
import { CartView } from '@/components/cart/cart-view'

export const metadata: Metadata = {
  title: 'Shopping Cart',
  description: 'Review your selected items before checkout.',
}

export default function CartPage() {
  return <CartView />
}
