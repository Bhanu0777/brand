import type { Metadata } from 'next'
import { notFound, redirect } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { CheckCircle, Package, Truck, MapPin, CreditCard, ArrowLeft } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Button } from '@/components/ui/button'
import { createClient } from '@/lib/supabase/server'
import { formatPrice, formatDate } from '@/utils/format'
import type { Order, OrderStatus, OrderItem } from '@/types'

export const metadata: Metadata = { title: 'Order Details' }

interface OrderPageProps {
  params: Promise<{ id: string }>
  searchParams: Promise<{ confirmed?: string }>
}

const STATUS_STEPS: OrderStatus[] = ['PENDING', 'PAID', 'CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED']

function orderStatusVariant(status: OrderStatus): 'default' | 'secondary' | 'success' | 'warning' | 'info' | 'destructive' {
  switch (status) {
    case 'DELIVERED': return 'success'
    case 'SHIPPED': return 'info'
    case 'PROCESSING': case 'CONFIRMED': case 'PAID': return 'warning'
    case 'CANCELLED': case 'REFUNDED': return 'destructive'
    default: return 'secondary'
  }
}

function OrderTimeline({ status }: { status: OrderStatus }) {
  const currentIdx = STATUS_STEPS.indexOf(status)
  const trackSteps = [
    { status: 'PENDING' as OrderStatus, label: 'Order Placed', icon: Package },
    { status: 'CONFIRMED' as OrderStatus, label: 'Confirmed', icon: CheckCircle },
    { status: 'PROCESSING' as OrderStatus, label: 'Processing', icon: Package },
    { status: 'SHIPPED' as OrderStatus, label: 'Shipped', icon: Truck },
    { status: 'DELIVERED' as OrderStatus, label: 'Delivered', icon: CheckCircle },
  ]

  if (status === 'CANCELLED' || status === 'REFUNDED') {
    return (
      <div className="flex items-center gap-2 text-red-600">
        <span className="text-sm font-medium">Order {status.toLowerCase()}</span>
      </div>
    )
  }

  return (
    <div className="flex items-center gap-0 overflow-x-auto pb-2">
      {trackSteps.map((step, idx) => {
        const stepIdx = STATUS_STEPS.indexOf(step.status)
        const done = currentIdx >= stepIdx
        const active = STATUS_STEPS[currentIdx] === step.status

        return (
          <div key={step.status} className="flex items-center gap-0">
            <div className="flex flex-col items-center">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold border-2 transition-colors ${
                  done
                    ? 'bg-amber-700 border-amber-700 text-white'
                    : 'border-stone-300 text-stone-400'
                } ${active ? 'ring-2 ring-amber-300' : ''}`}
              >
                {done ? '✓' : idx + 1}
              </div>
              <span className={`text-xs mt-1 text-center w-16 ${done ? 'text-amber-700 font-medium' : 'text-stone-400'}`}>
                {step.label}
              </span>
            </div>
            {idx < trackSteps.length - 1 && (
              <div className={`h-0.5 w-8 sm:w-12 mb-5 mx-1 ${done && currentIdx > stepIdx ? 'bg-amber-700' : 'bg-stone-200'}`} />
            )}
          </div>
        )
      })}
    </div>
  )
}

export default async function OrderPage({ params, searchParams }: OrderPageProps) {
  const { id } = await params
  const { confirmed } = await searchParams

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')

  const { data: order } = await supabase
    .from('orders')
    .select(`
      *,
      items:order_items(*, product:products(name, slug, images:product_images(url, alt_text))),
      payment:payments(*)
    `)
    .eq('id', id)
    .eq('user_id', user.id)
    .single()

  if (!order) notFound()

  const o = order as Order
  const rawOrder = order as Record<string, string>

  type AddrShape = {
    full_name: string
    phone: string
    address_line1: string
    address_line2?: string | null
    city: string
    state: string
    postal_code: string
  }

  const snapshot = rawOrder.shipping_address_snapshot as unknown as AddrShape | null
  const shippingAddr: AddrShape = snapshot ?? {
    full_name: rawOrder.shipping_name,
    phone: rawOrder.shipping_phone,
    address_line1: rawOrder.shipping_address,
    city: rawOrder.shipping_city,
    state: rawOrder.shipping_state,
    postal_code: rawOrder.shipping_pincode,
  }

  return (
    <div className="bg-[#FDFAF6] min-h-screen">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 max-w-4xl">
        {/* Confirmation banner */}
        {confirmed === 'true' && (
          <div className="bg-green-50 border border-green-200 rounded-xl p-5 mb-6 flex items-start gap-3">
            <CheckCircle className="h-6 w-6 text-green-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-green-800">Order placed successfully!</p>
              <p className="text-sm text-green-600 mt-0.5">
                Thank you for your order. We&apos;ll send you updates as it&apos;s processed.
              </p>
            </div>
          </div>
        )}

        <div className="flex items-center justify-between mb-6">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <h1 className="text-xl sm:text-2xl font-bold text-stone-900">{o.order_number}</h1>
              <Badge variant={orderStatusVariant(o.status as OrderStatus)}>{o.status}</Badge>
            </div>
            <p className="text-sm text-stone-500">{formatDate(o.created_at)}</p>
          </div>
          <Link href="/orders">
            <Button variant="ghost" size="sm" className="gap-1">
              <ArrowLeft className="h-4 w-4" /> All Orders
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            {/* Timeline */}
            <div className="bg-white rounded-xl border border-stone-100 p-5">
              <h2 className="font-semibold text-stone-900 mb-4">Order Status</h2>
              <OrderTimeline status={o.status as OrderStatus} />
            </div>

            {/* Items */}
            <div className="bg-white rounded-xl border border-stone-100 p-5">
              <h2 className="font-semibold text-stone-900 mb-4">Items Ordered</h2>
              <div className="space-y-4">
                {o.items?.map((item: OrderItem) => (
                  <div key={item.id} className="flex items-center gap-3">
                    <div className="relative w-14 h-14 rounded-lg overflow-hidden bg-stone-100 shrink-0">
                      {(item.product as { images?: Array<{url: string; alt_text?: string}> })?.images?.[0]?.url && (
                        <Image
                          src={(item.product as { images: Array<{url: string; alt_text?: string}> }).images[0].url}
                          alt={item.product_name}
                          fill
                          className="object-cover"
                          sizes="56px"
                        />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-stone-900 text-sm truncate">{item.product_name}</p>
                      <p className="text-xs text-stone-400">SKU: {item.sku} · Qty: {item.quantity}</p>
                    </div>
                    <p className="text-sm font-semibold shrink-0">{formatPrice(item.total_price)}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-4">
            {/* Price summary */}
            <div className="bg-white rounded-xl border border-stone-100 p-5">
              <h2 className="font-semibold text-stone-900 mb-3 flex items-center gap-2">
                <CreditCard className="h-4 w-4 text-amber-700" />
                Payment
              </h2>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between text-stone-600">
                  <span>Subtotal</span>
                  <span>{formatPrice(o.subtotal)}</span>
                </div>
                <div className="flex justify-between text-stone-600">
                  <span>Shipping</span>
                  <span>{o.shipping_amount === 0 ? 'FREE' : formatPrice(o.shipping_amount)}</span>
                </div>
                <div className="flex justify-between text-stone-600">
                  <span>Tax</span>
                  <span>{formatPrice(o.tax_amount)}</span>
                </div>
                <Separator />
                <div className="flex justify-between font-bold text-stone-900">
                  <span>Total</span>
                  <span>{formatPrice(o.total_amount)}</span>
                </div>
                <div className="flex justify-between text-stone-500 pt-1">
                  <span>Payment Status</span>
                  <Badge variant={o.payment_status === 'PAID' ? 'success' : 'warning'} className="text-xs">
                    {String(o.payment_status)}
                  </Badge>
                </div>
              </div>
            </div>

            {/* Shipping address */}
            <div className="bg-white rounded-xl border border-stone-100 p-5">
              <h2 className="font-semibold text-stone-900 mb-3 flex items-center gap-2">
                <MapPin className="h-4 w-4 text-amber-700" />
                Shipping Address
              </h2>
              <div className="text-sm text-stone-600 space-y-0.5">
                <p className="font-medium text-stone-900">{shippingAddr.full_name}</p>
                <p>{shippingAddr.address_line1}</p>
                {shippingAddr.address_line2 && <p>{shippingAddr.address_line2}</p>}
                <p>{shippingAddr.city}, {shippingAddr.state} {shippingAddr.postal_code}</p>
                <p>{shippingAddr.phone}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
