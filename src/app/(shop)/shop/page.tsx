import type { Metadata } from 'next'
import { Suspense } from 'react'
import { Search } from 'lucide-react'
import { ProductCard } from '@/components/product/product-card'
import { ProductGridSkeleton } from '@/components/product/product-card-skeleton'
import { ShopFilters } from '@/components/product/shop-filters'
import { ShopSort } from '@/components/product/shop-sort'
import { Pagination } from '@/components/product/pagination'
import { EmptyState } from '@/components/shared/empty-state'
import { getProducts, getCategories } from '@/services/productService'
import type { ProductFilters } from '@/types'

export const metadata: Metadata = {
  title: 'Shop',
  description: 'Browse our full collection of handcrafted homemade products.',
}

interface ShopPageProps {
  searchParams: Promise<{
    category?: string
    minPrice?: string
    maxPrice?: string
    inStock?: string
    search?: string
    sort?: string
    page?: string
  }>
}

async function ProductGrid({ filters }: { filters: ProductFilters }) {
  const { data: products, total, page, limit, totalPages } = await getProducts(filters)

  if (products.length === 0) {
    return (
      <EmptyState
        title="No products found"
        message="Try adjusting your filters or search term."
        actionLabel="Clear Filters"
        actionHref="/shop"
      />
    )
  }

  return (
    <div>
      <p className="text-sm text-stone-500 mb-4">
        Showing {Math.min((page - 1) * limit + 1, total)}–{Math.min(page * limit, total)} of {total} products
      </p>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
      <Pagination currentPage={page} totalPages={totalPages} />
    </div>
  )
}

export default async function ShopPage({ searchParams }: ShopPageProps) {
  const sp = await searchParams
  const filters: ProductFilters = {
    category: sp.category,
    minPrice: sp.minPrice ? Number(sp.minPrice) : undefined,
    maxPrice: sp.maxPrice ? Number(sp.maxPrice) : undefined,
    inStock: sp.inStock === 'true',
    search: sp.search,
    sort: (sp.sort as ProductFilters['sort']) || 'newest',
    page: sp.page ? Number(sp.page) : 1,
    limit: 12,
  }

  const categories = await getCategories()

  return (
    <div className="bg-[#FDFAF6] min-h-screen">
      {/* Header */}
      <div className="bg-white border-b border-stone-100 py-8">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl font-bold text-stone-900">Shop</h1>
          <p className="text-stone-500 mt-1">
            Handcrafted products made with care
          </p>
          {filters.search && (
            <div className="mt-3 flex items-center gap-2 text-sm text-stone-600">
              <Search className="h-4 w-4" />
              Search results for <span className="font-medium text-stone-900">&ldquo;{filters.search}&rdquo;</span>
            </div>
          )}
        </div>
      </div>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar Filters */}
          <div className="lg:w-56 shrink-0">
            <Suspense fallback={null}>
              <ShopFilters categories={categories} />
            </Suspense>
          </div>

          {/* Products */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between mb-6">
              <Suspense fallback={null}>
                <ShopSort />
              </Suspense>
            </div>

            <Suspense fallback={<ProductGridSkeleton count={12} />}>
              <ProductGrid filters={filters} />
            </Suspense>
          </div>
        </div>
      </div>
    </div>
  )
}
