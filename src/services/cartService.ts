/**
 * cartService — server-side functions only (used from Server Components / Route Handlers).
 * For client-side cart sync after login, use syncCartToServerClient below.
 */
import { createClient } from '@/lib/supabase/server'
import type { CartItem } from '@/types'

export async function getServerCart(userId: string): Promise<CartItem[]> {
  const supabase = await createClient()

  const { data: cart } = await supabase
    .from('carts')
    .select('id')
    .eq('user_id', userId)
    .single()

  if (!cart) return []

  const { data } = await supabase
    .from('cart_items')
    .select(`*, product:products(*, images:product_images(*))`)
    .eq('cart_id', cart.id)

  return data || []
}

export async function addToServerCart(
  userId: string,
  productId: string,
  quantity: number
): Promise<void> {
  const supabase = await createClient()

  const { data: cartId } = await supabase.rpc('get_or_create_cart', {
    p_user_id: userId,
  })

  const { error } = await supabase.from('cart_items').upsert(
    { cart_id: cartId, product_id: productId, quantity },
    { onConflict: 'cart_id,product_id' }
  )

  if (error) throw error
}
