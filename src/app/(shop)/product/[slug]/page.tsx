import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Script from 'next/script'
import Link from 'next/link'
import { ChevronRight, Package, Shield, RotateCcw } from 'lucide-react'
import { ProductGallery } from '@/components/product/product-gallery'
import { AddToCartButton } from '@/components/product/add-to-cart-button'
import { ProductCard } from '@/components/product/product-card'
import { StarRating } from '@/components/shared/star-rating'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { getProductBySlug, getRelatedProducts } from '@/services/productService'
import { formatPrice, discountPercent } from '@/utils/format'
import { getStockStatus, stockStatusLabel, stockStatusColor } from '@/utils/stock'
import { createClient } from '@/lib/supabase/server'

const BASE_URL = process.env.NEXT_PUBLIC_APP_URL || 'https://homemadegoods.in'

interface ProductPageProps {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { slug } = await params
  const product = await getProductBySlug(slug)
  if (!product) return { title: 'Product Not Found' }

  return {
    title: product.name,
    description: product.description || `Buy ${product.name} at HomemadeGoods`,
    openGraph: {
      title: product.name,
      description: product.description || '',
      images: product.images?.[0]?.url ? [product.images[0].url] : [],
      type: 'website',
    },
    alternates: {
      canonical: `${BASE_URL}/product/${product.slug}`,
    },
  }
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params
  const product = await getProductBySlug(slug)
  if (!product) notFound()

  const stockStatus = getStockStatus(product)
  const discount = discountPercent(product.price, product.compare_price ?? 0)

  const supabase = await createClient()
  const { data: reviews } = await supabase
    .from('reviews')
    .select(`*, profile:profiles(full_name, avatar_url)`)
    .eq('product_id', product.id)
    .eq('is_approved', true)
    .order('created_at', { ascending: false })
    .limit(10)

  const avgRating =
    reviews && reviews.length > 0
      ? reviews.reduce((s: number, r: { rating: number }) => s + r.rating, 0) / reviews.length
      : 0

  const relatedProducts = product.category_id
    ? await getRelatedProducts(product.category_id, product.id)
    : []

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.description || '',
    sku: product.sku,
    image: product.images?.map((i) => i.url) ?? [],
    offers: {
      '@type': 'Offer',
      url: `${BASE_URL}/product/${product.slug}`,
      priceCurrency: 'INR',
      price: product.price,
      availability:
        stockStatus === 'OUT_OF_STOCK'
          ? 'https://schema.org/OutOfStock'
          : 'https://schema.org/InStock',
      seller: { '@type': 'Organization', name: 'HomemadeGoods' },
    },
    ...(avgRating > 0 && {
      aggregateRating: {
        '@type': 'AggregateRating',
        ratingValue: avgRating.toFixed(1),
        reviewCount: reviews?.length ?? 0,
      },
    }),
  }

  return (
    <>
      <Script
        id="product-jsonld"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="bg-[#FDFAF6] min-h-screen">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-6">
          {/* Breadcrumb */}
          <nav className="flex items-center gap-1.5 text-sm text-stone-500 mb-6" aria-label="Breadcrumb">
            <Link href="/" className="hover:text-stone-700">Home</Link>
            <ChevronRight className="h-3.5 w-3.5" />
            <Link href="/shop" className="hover:text-stone-700">Shop</Link>
            {product.category && (
              <>
                <ChevronRight className="h-3.5 w-3.5" />
                <Link href={`/shop?category=${product.category.slug}`} className="hover:text-stone-700">
                  {product.category.name}
                </Link>
              </>
            )}
            <ChevronRight className="h-3.5 w-3.5" />
            <span className="text-stone-900 font-medium truncate max-w-[200px]">{product.name}</span>
          </nav>

          {/* Main product section */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16">
            <ProductGallery images={product.images || []} productName={product.name} />

            <div className="space-y-5">
              {product.category && (
                <Link
                  href={`/shop?category=${product.category.slug}`}
                  className="text-xs font-medium text-amber-700 uppercase tracking-widest hover:underline"
                >
                  {product.category.name}
                </Link>
              )}

              <h1 className="text-2xl sm:text-3xl font-bold text-stone-900 leading-tight">
                {product.name}
              </h1>

              {avgRating > 0 && (
                <div className="flex items-center gap-2">
                  <StarRating rating={avgRating} showValue />
                  <span className="text-sm text-stone-400">
                    ({reviews?.length} review{reviews?.length !== 1 ? 's' : ''})
                  </span>
                </div>
              )}

              <div className="flex items-baseline gap-3">
                <span className="text-3xl font-bold text-stone-900">{formatPrice(product.price)}</span>
                {product.compare_price && product.compare_price > product.price && (
                  <>
                    <span className="text-xl text-stone-400 line-through">
                      {formatPrice(product.compare_price)}
                    </span>
                    <Badge variant="destructive">{discount}% OFF</Badge>
                  </>
                )}
              </div>

              {product.description && (
                <p className="text-stone-600 leading-relaxed">{product.description}</p>
              )}

              <div className="flex items-center gap-2">
                <span className={`text-sm font-medium ${stockStatusColor(stockStatus)}`}>
                  ● {stockStatusLabel(stockStatus)}
                </span>
                {stockStatus === 'LOW_STOCK' && (
                  <span className="text-xs text-amber-600">Only {product.stock_quantity} left!</span>
                )}
              </div>

              <p className="text-xs text-stone-400">SKU: {product.sku}</p>

              <Separator />
              <AddToCartButton product={product} />
              <Separator />

              <div className="grid grid-cols-3 gap-3">
                {[
                  { icon: Package, label: 'Secure Packaging' },
                  { icon: Shield, label: '100% Authentic' },
                  { icon: RotateCcw, label: 'Easy Returns' },
                ].map(({ icon: Icon, label }) => (
                  <div key={label} className="flex flex-col items-center gap-1.5 p-3 rounded-lg bg-stone-50 text-center">
                    <Icon className="h-5 w-5 text-stone-500" />
                    <span className="text-xs text-stone-600 font-medium">{label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Tabs */}
          <div className="mt-14">
            <Tabs defaultValue="description">
              <TabsList className="w-full sm:w-auto">
                <TabsTrigger value="description">Description</TabsTrigger>
                <TabsTrigger value="details">Product Details</TabsTrigger>
                <TabsTrigger value="reviews">
                  Reviews {reviews?.length ? `(${reviews.length})` : ''}
                </TabsTrigger>
              </TabsList>

              <TabsContent value="description" className="mt-6">
                <p className="text-stone-600 leading-relaxed whitespace-pre-wrap max-w-3xl">
                  {product.description || 'No description available.'}
                </p>
              </TabsContent>

              <TabsContent value="details" className="mt-6">
                <div className="max-w-lg space-y-3">
                  {[
                    { label: 'Materials', value: product.materials },
                    { label: 'Dimensions', value: product.dimensions },
                    { label: 'Weight', value: product.weight },
                    { label: 'Care Instructions', value: product.care_instructions },
                    { label: 'SKU', value: product.sku },
                  ]
                    .filter((item) => item.value)
                    .map(({ label, value }) => (
                      <div key={label} className="flex gap-4 py-2 border-b border-stone-100">
                        <span className="text-sm font-medium text-stone-500 w-36 shrink-0">{label}</span>
                        <span className="text-sm text-stone-900">{value}</span>
                      </div>
                    ))}
                </div>
              </TabsContent>

              <TabsContent value="reviews" className="mt-6">
                {reviews && reviews.length > 0 ? (
                  <div className="space-y-6 max-w-2xl">
                    <div className="flex items-center gap-6 p-4 bg-stone-50 rounded-xl">
                      <div className="text-center">
                        <p className="text-4xl font-bold text-stone-900">{avgRating.toFixed(1)}</p>
                        <StarRating rating={avgRating} size="sm" className="mt-1 justify-center" />
                        <p className="text-xs text-stone-400 mt-1">{reviews.length} reviews</p>
                      </div>
                      <div className="flex-1 space-y-1">
                        {[5, 4, 3, 2, 1].map((star) => {
                          const count = reviews.filter((r: { rating: number }) => r.rating === star).length
                          const pct = reviews.length ? (count / reviews.length) * 100 : 0
                          return (
                            <div key={star} className="flex items-center gap-2 text-xs text-stone-500">
                              <span className="w-3">{star}</span>
                              <div className="flex-1 h-1.5 bg-stone-200 rounded-full overflow-hidden">
                                <div className="h-full bg-amber-400 rounded-full" style={{ width: `${pct}%` }} />
                              </div>
                              <span className="w-4">{count}</span>
                            </div>
                          )
                        })}
                      </div>
                    </div>

                    {reviews.map((review: {
                      id: string
                      rating: number
                      title: string | null
                      comment: string | null
                      created_at: string
                      profile?: { full_name: string | null; avatar_url: string | null }
                    }) => (
                      <div key={review.id} className="border-b border-stone-100 pb-6">
                        <div className="flex items-start gap-3">
                          <div className="h-9 w-9 rounded-full bg-amber-100 flex items-center justify-center shrink-0">
                            <span className="text-amber-800 text-sm font-semibold">
                              {review.profile?.full_name?.charAt(0)?.toUpperCase() || 'U'}
                            </span>
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <p className="text-sm font-semibold text-stone-900">
                                {review.profile?.full_name || 'Customer'}
                              </p>
                              <time className="text-xs text-stone-400">
                                {new Date(review.created_at).toLocaleDateString('en-IN', {
                                  month: 'short',
                                  year: 'numeric',
                                })}
                              </time>
                            </div>
                            <StarRating rating={review.rating} size="sm" className="mt-1 mb-2" />
                            {review.title && (
                              <p className="text-sm font-medium text-stone-800 mb-1">{review.title}</p>
                            )}
                            {review.comment && (
                              <p className="text-sm text-stone-600 leading-relaxed">{review.comment}</p>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-stone-500 text-sm">No reviews yet. Be the first to review this product!</p>
                )}
              </TabsContent>
            </Tabs>
          </div>

          {/* Related Products */}
          {relatedProducts.length > 0 && (
            <section className="mt-16">
              <h2 className="text-xl font-bold text-stone-900 mb-6">You Might Also Like</h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
                {relatedProducts.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
    </>
  )
}
