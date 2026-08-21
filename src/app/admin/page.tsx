import type { Metadata } from 'next'
import Link from 'next/link'
import { ShoppingBag, Package, Users, DollarSign, TrendingUp, Clock } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { createClient } from '@/lib/supabase/server'
import { formatPrice, formatDateShort } from '@/utils/format'
import type { Order, OrderStatus } from '@/types'

export const metadata: Metadata = { title: 'Admin Dashboard' }

function orderStatusVariant(status: OrderStatus): 'default' | 'secondary' | 'success' | 'warning' | 'info' | 'destructive' {
  switch (status) {
    case 'DELIVERED': return 'success'
    case 'SHIPPED': return 'info'
    case 'PROCESSING': case 'CONFIRMED': case 'PAID': return 'warning'
    case 'CANCELLED': case 'REFUNDED': return 'destructive'
    default: return 'secondary'
  }
}

export default async function AdminDashboard() {
  const supabase = await createClient()

  const [
    { count: totalOrders },
    { count: totalProducts },
    { count: totalCustomers },
    { data: recentOrders },
    { data: paidOrders },
  ] = await Promise.all([
    supabase.from('orders').select('*', { count: 'exact', head: true }),
    supabase.from('products').select('*', { count: 'exact', head: true }).eq('is_active', true),
    supabase.from('profiles').select('*', { count: 'exact', head: true }).eq('role', 'customer'),
    supabase
      .from('orders')
      .select('*, profile:profiles(full_name, email)')
      .order('created_at', { ascending: false })
      .limit(10),
    supabase
      .from('orders')
      .select('total_amount, created_at')
      .eq('payment_status', 'PAID'),
  ])

  const totalSales = paidOrders?.reduce((sum: number, o: { total_amount: number }) => sum + o.total_amount, 0) || 0

  // Sales stats
  const now = new Date()
  const dayStart = new Date(now); dayStart.setHours(0, 0, 0, 0)
  const weekStart = new Date(now); weekStart.setDate(now.getDate() - 7)
  const monthStart = new Date(now); monthStart.setDate(1); monthStart.setHours(0, 0, 0, 0)

  const dailySales = paidOrders
    ?.filter((o: { created_at: string }) => new Date(o.created_at) >= dayStart)
    .reduce((s: number, o: { total_amount: number }) => s + o.total_amount, 0) || 0
  const weeklySales = paidOrders
    ?.filter((o: { created_at: string }) => new Date(o.created_at) >= weekStart)
    .reduce((s: number, o: { total_amount: number }) => s + o.total_amount, 0) || 0
  const monthlySales = paidOrders
    ?.filter((o: { created_at: string }) => new Date(o.created_at) >= monthStart)
    .reduce((s: number, o: { total_amount: number }) => s + o.total_amount, 0) || 0

  const stats = [
    { label: 'Total Sales', value: formatPrice(totalSales), icon: DollarSign, color: 'text-green-600', bg: 'bg-green-50' },
    { label: 'Total Orders', value: String(totalOrders || 0), icon: ShoppingBag, color: 'text-blue-600', bg: 'bg-blue-50' },
    { label: 'Active Products', value: String(totalProducts || 0), icon: Package, color: 'text-amber-600', bg: 'bg-amber-50' },
    { label: 'Customers', value: String(totalCustomers || 0), icon: Users, color: 'text-purple-600', bg: 'bg-purple-50' },
  ]

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-stone-900">Dashboard</h1>
        <p className="text-stone-500 mt-1">Welcome back, here&apos;s what&apos;s happening.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <Card key={stat.label}>
            <CardContent className="p-5">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-stone-500">{stat.label}</span>
                <div className={`p-2 rounded-lg ${stat.bg}`}>
                  <stat.icon className={`h-4 w-4 ${stat.color}`} />
                </div>
              </div>
              <p className="text-2xl font-bold text-stone-900">{stat.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Sales Overview */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { label: 'Today', value: dailySales, icon: Clock },
          { label: 'This Week', value: weeklySales, icon: TrendingUp },
          { label: 'This Month', value: monthlySales, icon: DollarSign },
        ].map(({ label, value, icon: Icon }) => (
          <Card key={label}>
            <CardContent className="p-5 flex items-center gap-4">
              <div className="p-3 rounded-xl bg-amber-50">
                <Icon className="h-5 w-5 text-amber-700" />
              </div>
              <div>
                <p className="text-sm text-stone-500">{label}</p>
                <p className="text-xl font-bold text-stone-900">{formatPrice(value)}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Recent Orders */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Recent Orders</CardTitle>
          <Link href="/admin/orders" className="text-sm text-amber-700 hover:underline">
            View all
          </Link>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-stone-100 text-stone-500 text-left">
                  <th className="pb-3 pr-4 font-medium">Order</th>
                  <th className="pb-3 pr-4 font-medium">Customer</th>
                  <th className="pb-3 pr-4 font-medium">Amount</th>
                  <th className="pb-3 pr-4 font-medium">Status</th>
                  <th className="pb-3 font-medium">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-50">
                {recentOrders?.map((order: Order & { profile?: { full_name: string; email: string } }) => (
                  <tr key={order.id} className="hover:bg-stone-50 transition-colors">
                    <td className="py-3 pr-4">
                      <Link href={`/admin/orders/${order.id}`} className="font-medium text-stone-900 hover:text-amber-700">
                        {order.order_number}
                      </Link>
                    </td>
                    <td className="py-3 pr-4 text-stone-600 max-w-[140px] truncate">
                      {order.profile?.full_name || '—'}
                    </td>
                    <td className="py-3 pr-4 font-medium">{formatPrice(order.total_amount)}</td>
                    <td className="py-3 pr-4">
                      <Badge variant={orderStatusVariant(order.status as OrderStatus)}>
                        {order.status}
                      </Badge>
                    </td>
                    <td className="py-3 text-stone-400">{formatDateShort(order.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!recentOrders?.length && (
              <p className="text-center text-stone-400 py-8 text-sm">No orders yet.</p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
