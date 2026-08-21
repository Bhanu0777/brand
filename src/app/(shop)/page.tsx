import type { Metadata } from 'next'
import Link from 'next/link'
import Image from 'next/image'
import { ArrowRight, Leaf, Heart, Award, Truck } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ProductCard } from '@/components/product/product-card'
import { StarRating } from '@/components/shared/star-rating'
import { createClient } from '@/lib/supabase/server'
import { NewsletterForm } from '@/components/shared/newsletter-form'
import type { Product, Category } from '@/types'

export const metadata: Metadata = {
  title: 'HomemadeGoods — Made with Care, Made for You',
  description: 'Discover premium handcrafted homemade products for your home, kitchen, and gifting needs.',
}

async function getFeaturedProducts(): Promise<Product[]> {
  const supabase = await createClient()
  const { data } = await supabase
    .from('products')
    .select(`
      *,
      category:categories(*),
      images:product_images(*)
    `)
    .eq('is_active', true)
    .gt('stock_quantity', 0)
    .order('created_at', { ascending: false })
    .limit(8)
  return (data as Product[]) || []
}

async function getCategories(): Promise<Category[]> {
  const supabase = await createClient()
  const { data } = await supabase
    .from('categories')
    .select('*')
    .eq('is_active', true)
    .order('name')
    .limit(6)
  return data || []
}

async function getBestSellers(): Promise<Product[]> {
  const supabase = await createClient()
  const { data } = await supabase
    .from('products')
    .select(`
      *,
      category:categories(*),
      images:product_images(*)
    `)
    .eq('is_active', true)
    .gt('stock_quantity', 0)
    .order('created_at', { ascending: true })
    .limit(4)
  return (data as Product[]) || []
}

const whyUs = [
  {
    icon: Leaf,
    title: 'Natural Ingredients',
    description: 'Every product is made using natural, quality materials with no harmful additives.',
  },
  {
    icon: Heart,
    title: 'Made with Love',
    description: 'Each item is carefully handcrafted by skilled artisans who put their heart into their work.',
  },
  {
    icon: Award,
    title: 'Quality Guaranteed',
    description: 'We stand behind every product. Not satisfied? We make it right.',
  },
  {
    icon: Truck,
    title: 'Fast Delivery',
    description: 'Secure packaging and timely delivery to your doorstep across India.',
  },
]

const testimonials = [
  {
    name: 'Priya Sharma',
    location: 'Mumbai',
    rating: 5,
    text: 'The wooden tray I ordered is absolutely beautiful. You can tell someone made it with real care. Will definitely order again!',
    avatar: 'P',
  },
  {
    name: 'Rahul Verma',
    location: 'Bangalore',
    rating: 5,
    text: 'Gifted the handmade candle set to my mother. She loved every bit of it. Great packaging, fast delivery.',
    avatar: 'R',
  },
  {
    name: 'Ananya Nair',
    location: 'Chennai',
    rating: 4,
    text: 'The kitchen products are so well made. Love supporting small makers. HomemadeGoods makes it easy.',
    avatar: 'A',
  },
]

export default async function HomePage() {
  const [featuredProducts, categories, bestSellers] = await Promise.all([
    getFeaturedProducts(),
    getCategories(),
    getBestSellers(),
  ])

  return (
    <div className="bg-[#FDFAF6]">
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#F5EFE7] to-[#FDFAF6]">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-28 lg:py-36">
          <div className="max-w-2xl">
            <span className="inline-block text-sm font-medium text-amber-700 bg-amber-100 px-3 py-1 rounded-full mb-6">
              Handcrafted with care
            </span>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-stone-900 leading-tight mb-6">
              Made with care.
              <br />
              <span className="text-amber-700">Made for you.</span>
            </h1>
            <p className="text-lg text-stone-600 mb-8 leading-relaxed max-w-xl">
              Discover a curated collection of premium handcrafted products — each piece made by skilled artisans using natural materials, crafted with tradition and care.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link href="/shop">
                <Button variant="amber" size="lg" className="gap-2">
                  Shop Now
                  <ArrowRight className="h-5 w-5" />
                </Button>
              </Link>
              <Link href="/shop">
                <Button variant="outline" size="lg">
                  Explore Collection
                </Button>
              </Link>
            </div>
            <div className="mt-10 flex items-center gap-6">
              <div className="text-center">
                <p className="text-2xl font-bold text-stone-900">500+</p>
                <p className="text-sm text-stone-500">Happy Customers</p>
              </div>
              <div className="w-px h-10 bg-stone-200" />
              <div className="text-center">
                <p className="text-2xl font-bold text-stone-900">100%</p>
                <p className="text-sm text-stone-500">Handcrafted</p>
              </div>
              <div className="w-px h-10 bg-stone-200" />
              <div className="text-center">
                <p className="text-2xl font-bold text-stone-900">4.8★</p>
                <p className="text-sm text-stone-500">Avg. Rating</p>
              </div>
            </div>
          </div>
        </div>
        {/* Decorative */}
        <div className="absolute right-0 top-0 h-full w-1/3 bg-gradient-to-l from-amber-50 to-transparent pointer-events-none hidden lg:block" />
      </section>

      {/* Featured Products */}
      {featuredProducts.length > 0 && (
        <section className="container mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold text-stone-900">Featured Products</h2>
              <p className="text-stone-500 mt-1">Handpicked favorites from our collection</p>
            </div>
            <Link href="/shop">
              <Button variant="ghost" className="gap-1 hidden sm:flex">
                View All <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
          <div className="mt-6 sm:hidden text-center">
            <Link href="/shop">
              <Button variant="outline">View All Products</Button>
            </Link>
          </div>
        </section>
      )}

      {/* Categories */}
      {categories.length > 0 && (
        <section className="bg-white py-16">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-10">
              <h2 className="text-2xl sm:text-3xl font-bold text-stone-900">Shop by Category</h2>
              <p className="text-stone-500 mt-2">Find exactly what you&apos;re looking for</p>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
              {categories.map((cat) => (
                <Link
                  key={cat.id}
                  href={`/shop?category=${cat.slug}`}
                  className="group flex flex-col items-center gap-3 p-4 rounded-xl border border-stone-100 hover:border-amber-200 hover:bg-amber-50 transition-all duration-200"
                >
                  <div className="w-14 h-14 rounded-full bg-stone-100 group-hover:bg-amber-100 transition-colors flex items-center justify-center overflow-hidden">
                    {cat.image_url ? (
                      <Image
                        src={cat.image_url}
                        alt={cat.name}
                        width={56}
                        height={56}
                        className="object-cover w-full h-full rounded-full"
                      />
                    ) : (
                      <span className="text-2xl">🏠</span>
                    )}
                  </div>
                  <span className="text-sm font-medium text-stone-700 text-center">{cat.name}</span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Best Sellers */}
      {bestSellers.length > 0 && (
        <section className="container mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold text-stone-900">Best Sellers</h2>
              <p className="text-stone-500 mt-1">Our most-loved products</p>
            </div>
            <Link href="/shop?sort=best_selling">
              <Button variant="ghost" className="gap-1 hidden sm:flex">
                View All <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
            {bestSellers.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      )}

      {/* Why HomemadeGoods */}
      <section className="bg-stone-900 py-16">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-white">Why HomemadeGoods?</h2>
            <p className="text-stone-400 mt-2">What makes us different</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {whyUs.map((item) => (
              <div key={item.title} className="text-center space-y-3">
                <div className="w-12 h-12 rounded-xl bg-amber-700 flex items-center justify-center mx-auto">
                  <item.icon className="h-6 w-6 text-white" />
                </div>
                <h3 className="font-semibold text-white">{item.title}</h3>
                <p className="text-sm text-stone-400 leading-relaxed">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-16 bg-[#F5EFE7]">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-stone-900">What Customers Say</h2>
            <p className="text-stone-500 mt-2">Real reviews from real customers</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map((t) => (
              <div key={t.name} className="bg-white rounded-xl p-6 shadow-sm border border-stone-100">
                <StarRating rating={t.rating} size="sm" className="mb-3" />
                <p className="text-stone-600 text-sm leading-relaxed mb-4">&ldquo;{t.text}&rdquo;</p>
                <div className="flex items-center gap-3">
                  <div className="h-9 w-9 rounded-full bg-amber-100 flex items-center justify-center">
                    <span className="text-amber-800 text-sm font-semibold">{t.avatar}</span>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-stone-900">{t.name}</p>
                    <p className="text-xs text-stone-400">{t.location}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Newsletter */}
      <section className="container mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="bg-amber-700 rounded-2xl p-8 sm:p-12 text-center text-white">
          <h2 className="text-2xl sm:text-3xl font-bold mb-3">Stay in the Loop</h2>
          <p className="text-amber-100 mb-8 max-w-md mx-auto">
            Get early access to new products, special offers, and stories from our artisans.
          </p>
          <NewsletterForm />
        </div>
      </section>
    </div>
  )
}
