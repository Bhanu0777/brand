import type { Metadata } from 'next'
import { Users } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { createClient } from '@/lib/supabase/server'
import { formatDate } from '@/utils/format'

export const metadata: Metadata = { title: 'Customers — Admin' }

interface CustomerRow {
  id: string
  full_name: string | null
  email: string
  phone: string | null
  created_at: string
  order_count: number
}

export default async function AdminCustomersPage() {
  const supabase = await createClient()

  // Fetch all customers with their order count
  const { data: profiles } = await supabase
    .from('profiles')
    .select('id, full_name, email, phone, created_at')
    .eq('role', 'customer')
    .order('created_at', { ascending: false })

  // Get order counts per user
  const { data: orderCounts } = await supabase
    .from('orders')
    .select('user_id')

  const countMap: Record<string, number> = {}
  orderCounts?.forEach((o: { user_id: string }) => {
    countMap[o.user_id] = (countMap[o.user_id] ?? 0) + 1
  })

  const customers: CustomerRow[] = (profiles ?? []).map((p) => ({
    ...p,
    order_count: countMap[p.id] ?? 0,
  }))

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="p-2 rounded-xl bg-purple-50">
          <Users className="h-5 w-5 text-purple-600" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-stone-900">Customers</h1>
          <p className="text-stone-500 text-sm">{customers.length} registered customers</p>
        </div>
      </div>

      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-stone-50 border-b border-stone-100">
                <tr className="text-stone-500 text-left">
                  <th className="px-4 py-3 font-medium">Customer</th>
                  <th className="px-4 py-3 font-medium">Phone</th>
                  <th className="px-4 py-3 font-medium">Orders</th>
                  <th className="px-4 py-3 font-medium">Joined</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-50">
                {customers.map((c) => (
                  <tr key={c.id} className="hover:bg-stone-50 transition-colors">
                    <td className="px-4 py-3">
                      <p className="font-medium text-stone-900">{c.full_name || '—'}</p>
                      <p className="text-xs text-stone-400">{c.email}</p>
                    </td>
                    <td className="px-4 py-3 text-stone-600">{c.phone || '—'}</td>
                    <td className="px-4 py-3">
                      <span className={`font-semibold ${c.order_count > 0 ? 'text-amber-700' : 'text-stone-400'}`}>
                        {c.order_count}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-stone-400">{formatDate(c.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!customers.length && (
              <p className="text-center text-stone-400 py-12 text-sm">No customers yet.</p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
