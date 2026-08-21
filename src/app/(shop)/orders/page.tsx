import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { Package } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { EmptyState } from '@/components/shared/empty-state'
import { createClient } from '@/lib/supabase/server'
import { formatPrice, formatDate } from '@/utils/format'
import type { Order, OrderStatus } from '@/types'

export const metadata: Metadata = {
  title: 'My Orders',
  description: 'View your order history.',
}

function orderStatusVariant(status: OrderStatus): 'default' | 'secondary' | 'success' | 'warning' | 'info' | 'destructive' {
  switch (status) {
    case 'DELIVERED': return 'success'
    case 'SHIPPED': return 'info'
    case 'PROCESSING':
    case 'CONFIRMED':
    case 'PAID': return 'warning'
    case 'CANCELLED':
    case 'REFUNDED': return 'destructive'
    default: return 'secondary'
  }
}

export default async function OrdersPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login?redirectTo=/orders')

  const { data: orders } = await supabase
    .from('orders')
    .select('*, items:order_items(*)')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  return (
    <div className="bg-[#FDFAF6] min-h-screen">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 max-w-4xl">
        <h1 className="text-2xl sm:text-3xl font-bold text-stone-900 mb-8">My Orders</h1>

        {!orders?.length ? (
          <EmptyState
            Icon={Package}
            title="No orders yet"
            message="Start shopping to see your orders here."
            actionLabel="Browse Products"
            actionHref="/shop"
          />
        ) : (
          <div className="space-y-4">
            {orders.map((order: Order) => (
              <Link key={order.id} href={`/orders/${order.id}`}>
                <div className="bg-white rounded-xl border border-stone-100 p-5 hover:border-amber-200 transition-colors cursor-pointer">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-semibold text-stone-900">{order.order_number}</span>
                        <Badge variant={orderStatusVariant(order.status as OrderStatus)}>
                          {order.status}
                        </Badge>
                      </div>
                      <p className="text-sm text-stone-500">{formatDate(order.created_at)}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-stone-900">{formatPrice(order.total_amount)}</p>
                      <p className="text-xs text-stone-400">{order.items?.length || 0} item(s)</p>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
