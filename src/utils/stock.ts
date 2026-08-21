import type { Product, StockStatus } from '@/types'

export function getStockStatus(product: Product): StockStatus {
  if (product.stock_quantity <= 0) return 'OUT_OF_STOCK'
  if (product.stock_quantity <= product.low_stock_threshold) return 'LOW_STOCK'
  return 'IN_STOCK'
}

export function isAvailableForPurchase(product: Product): boolean {
  return product.is_active && product.stock_quantity > 0
}

export function stockStatusLabel(status: StockStatus): string {
  switch (status) {
    case 'IN_STOCK': return 'In Stock'
    case 'LOW_STOCK': return 'Low Stock'
    case 'OUT_OF_STOCK': return 'Out of Stock'
  }
}

export function stockStatusColor(status: StockStatus): string {
  switch (status) {
    case 'IN_STOCK': return 'text-green-600'
    case 'LOW_STOCK': return 'text-amber-600'
    case 'OUT_OF_STOCK': return 'text-red-600'
  }
}
