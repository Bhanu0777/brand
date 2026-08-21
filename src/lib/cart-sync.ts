/**
 * Client-side cart sync — safe to import in Client Components.
 * Uses the browser Supabase client, not next/headers.
 */
import { createClient } from '@/lib/supabase/client'
import type { GuestCartItem } from '@/types'

export async function syncCartToServer(
  userId: string,
  guestItems: GuestCartItem[]
): Promise<void> {
  if (!guestItems.length) return
  const supabase = createClient()

  const { data: cartId } = await supabase.rpc('get_or_create_cart', {
    p_user_id: userId,
  })

  if (!cartId) return

  for (const item of guestItems) {
    await supabase.from('cart_items').upsert(
      {
        cart_id: cartId,
        product_id: item.product_id,
        quantity: item.quantity,
      },
      { onConflict: 'cart_id,product_id' }
    )
  }
}
