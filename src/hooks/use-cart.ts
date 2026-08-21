'use client'

import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { GuestCartItem, Product } from '@/types'

interface CartStore {
  items: GuestCartItem[]
  addItem: (product: Product, quantity?: number) => void
  removeItem: (productId: string) => void
  updateQuantity: (productId: string, quantity: number) => void
  clearCart: () => void
  itemCount: () => number
  subtotal: () => number
  mergeWithServerCart: (serverItems: GuestCartItem[]) => void
}

export const useCart = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],

      addItem: (product, quantity = 1) => {
        set((state) => {
          const existing = state.items.find((i) => i.product_id === product.id)
          if (existing) {
            return {
              items: state.items.map((i) =>
                i.product_id === product.id
                  ? { ...i, quantity: Math.min(i.quantity + quantity, product.stock_quantity) }
                  : i
              ),
            }
          }
          return {
            items: [
              ...state.items,
              { product_id: product.id, quantity: Math.min(quantity, product.stock_quantity), product },
            ],
          }
        })
      },

      removeItem: (productId) => {
        set((state) => ({
          items: state.items.filter((i) => i.product_id !== productId),
        }))
      },

      updateQuantity: (productId, quantity) => {
        if (quantity <= 0) {
          get().removeItem(productId)
          return
        }
        set((state) => ({
          items: state.items.map((i) =>
            i.product_id === productId ? { ...i, quantity } : i
          ),
        }))
      },

      clearCart: () => set({ items: [] }),

      itemCount: () => get().items.reduce((sum, i) => sum + i.quantity, 0),

      subtotal: () =>
        get().items.reduce((sum, i) => sum + i.product.price * i.quantity, 0),

      mergeWithServerCart: (serverItems) => {
        set((state) => {
          const merged = [...serverItems]
          state.items.forEach((localItem) => {
            const existing = merged.find((i) => i.product_id === localItem.product_id)
            if (existing) {
              existing.quantity = Math.max(existing.quantity, localItem.quantity)
            } else {
              merged.push(localItem)
            }
          })
          return { items: merged }
        })
      },
    }),
    {
      name: 'homemadegoods-cart',
    }
  )
)
