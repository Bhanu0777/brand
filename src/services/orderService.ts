import { createClient } from '@/lib/supabase/server'
import type { Order } from '@/types'

export async function getOrdersByUser(userId: string): Promise<Order[]> {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('orders')
    .select(`*, items:order_items(*)`)
    .eq('user_id', userId)
    .order('created_at', { ascending: false })

  if (error) throw error
  return (data as Order[]) || []
}

export async function getOrderById(id: string, userId?: string): Promise<Order | null> {
  const supabase = await createClient()

  let query = supabase
    .from('orders')
    .select(`*, items:order_items(*, product:products(name, slug, images:product_images(url))), payment:payments(*)`)
    .eq('id', id)

  if (userId) query = query.eq('user_id', userId)

  const { data, error } = await query.single()
  if (error) return null
  return data as Order
}

export async function getOrderByNumber(orderNumber: string): Promise<Order | null> {
  const supabase = await createClient()

  const { data } = await supabase
    .from('orders')
    .select(`*, items:order_items(*, product:products(name, slug, images:product_images(url))), payment:payments(*)`)
    .eq('order_number', orderNumber)
    .single()

  return data as Order || null
}
