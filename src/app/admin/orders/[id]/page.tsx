import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { ArrowLeft, MapPin, CreditCard, User } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { createClient } from '@/lib/supabase/server'
import { formatPrice, formatDate } from '@/utils/format'
import { updateOrderStatusFromForm } from '@/app/admin/products/actions'
import type { OrderStatus, OrderItem } from '@/types'

export const metadata: Metadata = { title: 'Order Detail — Admin' }

interface Props { params: Promise<{ id: string }> }

const ALL_STATUSES: OrderStatus[] = [
  'PENDING', 'PAID', 'CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED', 'REFUNDED',
]

function statusVariant(status: OrderStatus): 'default' | 'secondary' | 'success' | 'warning' | 'info' | 'destructive' {
  switch (status) {
    case 'DELIVERED': return 'success'
    case 'SHIPPED': return 'info'
    case 'PROCESSING': case 'CONFIRMED': case 'PAID': return 'warning'
    case 'CANCELLED': case 'REFUNDED': return 'destructive'
    default: return 'secondary'
  }
}

export default async function AdminOrderDetailPage({ params }: Props) {
  const { id } = await params
  const supabase = await createClient()

  const { data: order } = await supabase
    .from('orders')
    .select(`
      *,
      items:order_items(*, product:products(name, slug, images:product_images(url))),
      payment:payments(*),
      profile:profiles(full_name, email, phone)
    `)
    .eq('id', id)
    .single()

  if (!order) notFound()

  type AddrShape = {
    full_name: string
    phone: string
    address_line1: string
    address_line2?: string | null
    city: string
    state: string
    postal_code: string
  }

  const rawOrder = order as Record<string, string>
  const snapshot = rawOrder.shipping_address_snapshot as unknown as AddrShape | null
  const shippingAddr: AddrShape = snapshot ?? {
    full_name: rawOrder.shipping_name,
    phone: rawOrder.shipping_phone,
    address_line1: rawOrder.shipping_address,
    city: rawOrder.shipping_city,
    state: rawOrder.shipping_state,
    postal_code: rawOrder.shipping_pincode,
  }

  const updateStatusAction = updateOrderStatusFromForm.bind(null, order.id)

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href="/admin/orders">
            <Button variant="ghost" size="icon" className="h-8 w-8">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold text-stone-900">{order.order_number}</h1>
              <Badge variant={statusVariant(order.status as OrderStatus)}>{order.status}</Badge>
            </div>
            <p className="text-sm text-stone-500 mt-0.5">{formatDate(order.created_at)}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: items + status update */}
        <div className="lg:col-span-2 space-y-6">
          {/* Order items */}
          <Card>
            <CardHeader><CardTitle>Items</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              {order.items?.map((item: OrderItem & { product?: { name: string; slug: string; images?: Array<{ url: string }> } }) => (
                <div key={item.id} className="flex items-center gap-3">
                  <div className="relative w-14 h-14 rounded-lg overflow-hidden bg-stone-100 shrink-0">
                    {item.product?.images?.[0]?.url && (
                      <Image
                        src={item.product.images[0].url}
                        alt={item.product_name}
                        fill
                        className="object-cover"
                        sizes="56px"
                      />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-stone-900 text-sm">{item.product_name}</p>
                    <p className="text-xs text-stone-400">SKU: {item.sku} · Qty: {item.quantity}</p>
                    <p className="text-xs text-stone-400">{formatPrice(item.unit_price)} each</p>
                  </div>
                  <p className="text-sm font-semibold shrink-0">{formatPrice(item.total_price)}</p>
                </div>
              ))}

              <Separator />

              <div className="space-y-1.5 text-sm">
                <div className="flex justify-between text-stone-600">
                  <span>Subtotal</span><span>{formatPrice(order.subtotal)}</span>
                </div>
                <div className="flex justify-between text-stone-600">
                  <span>Shipping</span>
                  <span>{order.shipping_amount === 0 ? 'FREE' : formatPrice(order.shipping_amount)}</span>
                </div>
                <div className="flex justify-between text-stone-600">
                  <span>Tax</span><span>{formatPrice(order.tax_amount)}</span>
                </div>
                <Separator />
                <div className="flex justify-between font-bold text-stone-900 text-base">
                  <span>Total</span><span>{formatPrice(order.total_amount)}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Status update */}
          <Card>
            <CardHeader><CardTitle>Update Status</CardTitle></CardHeader>
            <CardContent>
              <form action={updateStatusAction} className="flex flex-wrap items-end gap-3">
                <div className="space-y-1.5 flex-1 min-w-[180px]">
                  <label htmlFor="status" className="text-sm font-medium text-stone-700">
                    New Status
                  </label>
                  <select
                    id="status"
                    name="status"
                    defaultValue={order.status}
                    className="flex h-10 w-full rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-stone-800"
                  >
                    {ALL_STATUSES.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
                <Button type="submit" variant="amber">Update Status</Button>
              </form>
            </CardContent>
          </Card>
        </div>

        {/* Right: customer + shipping + payment */}
        <div className="space-y-4">
          {/* Customer */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <User className="h-4 w-4 text-amber-700" /> Customer
              </CardTitle>
            </CardHeader>
            <CardContent className="text-sm space-y-1">
              <p className="font-medium text-stone-900">{order.profile?.full_name || '—'}</p>
              <p className="text-stone-500">{order.profile?.email}</p>
              {order.profile?.phone && <p className="text-stone-500">{order.profile.phone}</p>}
            </CardContent>
          </Card>

          {/* Shipping address */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <MapPin className="h-4 w-4 text-amber-700" /> Shipping
              </CardTitle>
            </CardHeader>
            <CardContent className="text-sm space-y-0.5 text-stone-600">
              <p className="font-medium text-stone-900">{shippingAddr.full_name}</p>
              <p>{shippingAddr.address_line1}</p>
              {shippingAddr.address_line2 && <p>{shippingAddr.address_line2}</p>}
              <p>{shippingAddr.city}, {shippingAddr.state} {shippingAddr.postal_code}</p>
              <p>{shippingAddr.phone}</p>
            </CardContent>
          </Card>

          {/* Payment */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <CreditCard className="h-4 w-4 text-amber-700" /> Payment
              </CardTitle>
            </CardHeader>
            <CardContent className="text-sm space-y-2">
              <div className="flex justify-between">
                <span className="text-stone-500">Status</span>
                <Badge variant={order.payment_status === 'PAID' ? 'success' : 'warning'} className="text-xs">
                  {order.payment_status}
                </Badge>
              </div>
              {order.payment?.razorpay_payment_id && (
                <div className="flex justify-between gap-2">
                  <span className="text-stone-500 shrink-0">Payment ID</span>
                  <span className="text-xs font-mono text-stone-700 truncate">
                    {order.payment.razorpay_payment_id}
                  </span>
                </div>
              )}
              {order.payment?.razorpay_order_id && (
                <div className="flex justify-between gap-2">
                  <span className="text-stone-500 shrink-0">Order ID</span>
                  <span className="text-xs font-mono text-stone-700 truncate">
                    {order.payment.razorpay_order_id}
                  </span>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
