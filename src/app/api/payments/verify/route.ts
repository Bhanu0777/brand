import { NextRequest, NextResponse } from 'next/server'
import { createHash, createHmac } from 'crypto'
import { createAdminClient } from '@/lib/supabase/admin'
import { createClient } from '@/lib/supabase/server'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const {
      order_id,
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    } = body

    if (!order_id || !razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    // Verify user auth
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Server-side signature verification (skip for dev fallback orders)
    const isDevOrder = razorpay_order_id.startsWith('dev_order_')

    if (!isDevOrder) {
      const expectedSignature = createHmac('sha256', process.env.RAZORPAY_KEY_SECRET!)
        .update(`${razorpay_order_id}|${razorpay_payment_id}`)
        .digest('hex')

      if (expectedSignature !== razorpay_signature) {
        console.error('Payment signature mismatch', { order_id })
        return NextResponse.json({ error: 'Invalid payment signature', success: false }, { status: 400 })
      }
    }

    const admin = createAdminClient()

    // Verify order belongs to user
    const { data: order, error: orderError } = await admin
      .from('orders')
      .select('id, user_id, total_amount, status, items:order_items(*)')
      .eq('id', order_id)
      .eq('user_id', user.id)
      .single()

    if (orderError || !order) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 })
    }

    // Idempotency: if already paid, return success
    if (order.status === 'PAID' || order.status === 'CONFIRMED') {
      return NextResponse.json({ success: true, order_id })
    }

    // Update payment record
    await admin
      .from('payments')
      .update({
        razorpay_payment_id,
        razorpay_signature,
        status: 'PAID',
      })
      .eq('razorpay_order_id', razorpay_order_id)

    // Update order status
    await admin
      .from('orders')
      .update({
        status: 'PAID',
        payment_status: 'PAID',
        payment_method: 'razorpay',
      })
      .eq('id', order_id)

    // Decrement inventory for each item
    const items = order.items as Array<{ product_id: string; quantity: number }>
    for (const item of items) {
      if (item.product_id) {
        await admin.rpc('decrement_stock', {
          p_product_id: item.product_id,
          p_quantity: item.quantity,
        })
      }
    }

    return NextResponse.json({ success: true, order_id })
  } catch (err) {
    console.error('[POST /api/payments/verify]', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
