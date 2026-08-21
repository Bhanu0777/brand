import type { Metadata } from 'next'
import Link from 'next/link'
import { Search } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { createClient } from '@/lib/supabase/server'
import { formatPrice, formatDateShort } from '@/utils/format'
import type { Order, OrderStatus } from '@/types'

export const metadata: Metadata = { title: 'Orders — Admin' }

interface Props {
  searchParams: Promise<{ status?: string; search?: string }>
}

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

export default async function AdminOrdersPage({ searchParams }: Props) {
  const { status, search } = await searchParams
  const supabase = await createClient()

  let query = supabase
    .from('orders')
    .select('*, profile:profiles(full_name, email)')
    .order('created_at', { ascending: false })
    .limit(100)

  if (status && ALL_STATUSES.includes(status as OrderStatus)) {
    query = query.eq('status', status)
  }

  if (search) {
    query = query.ilike('order_number', `%${search}%`)
  }

  const { data: orders } = await query

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-stone-900">Orders</h1>
        <p className="text-stone-500 text-sm mt-1">{orders?.length ?? 0} orders</p>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 items-center">
        {/* Search */}
        <form className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400 pointer-events-none" />
          <input
            name="search"
            defaultValue={search}
            placeholder="Search order number…"
            className="h-9 pl-9 pr-3 rounded-lg border border-stone-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-stone-800 w-56"
          />
          {status && <input type="hidden" name="status" value={status} />}
        </form>

        {/* Status tabs */}
        <div className="flex flex-wrap gap-1.5">
          <Link
            href="/admin/orders"
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              !status ? 'bg-stone-900 text-white' : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
            }`}
          >
            All
          </Link>
          {ALL_STATUSES.map((s) => (
            <Link
              key={s}
              href={`/admin/orders?status=${s}`}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                status === s ? 'bg-stone-900 text-white' : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
              }`}
            >
              {s}
            </Link>
          ))}
        </div>
      </div>

      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-stone-50 border-b border-stone-100">
                <tr className="text-stone-500 text-left">
                  <th className="px-4 py-3 font-medium">Order</th>
                  <th className="px-4 py-3 font-medium">Customer</th>
                  <th className="px-4 py-3 font-medium">Amount</th>
                  <th className="px-4 py-3 font-medium">Payment</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-50">
                {orders?.map((order: Order & { profile?: { full_name: string; email: string } }) => (
                  <tr key={order.id} className="hover:bg-stone-50 transition-colors">
                    <td className="px-4 py-3">
                      <Link
                        href={`/admin/orders/${order.id}`}
                        className="font-medium text-stone-900 hover:text-amber-700 transition-colors"
                      >
                        {order.order_number}
                      </Link>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-stone-700 max-w-[160px] truncate">
                        {order.profile?.full_name || '—'}
                      </p>
                      <p className="text-xs text-stone-400 truncate max-w-[160px]">
                        {order.profile?.email || ''}
                      </p>
                    </td>
                    <td className="px-4 py-3 font-medium">{formatPrice(order.total_amount)}</td>
                    <td className="px-4 py-3">
                      <Badge variant={order.payment_status === 'PAID' ? 'success' : 'warning'} className="text-xs">
                        {order.payment_status}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={statusVariant(order.status as OrderStatus)} className="text-xs">
                        {order.status}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-stone-400">{formatDateShort(order.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!orders?.length && (
              <p className="text-center text-stone-400 py-12 text-sm">No orders found.</p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
