import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { createClient } from '@/lib/supabase/server'
import { generateOrderNumber } from '@/utils/format'

const SHIPPING_THRESHOLD = 999
const SHIPPING_COST = 99
const TAX_RATE = 0.05

const razorpayConfigured =
  process.env.RAZORPAY_KEY_ID &&
  process.env.RAZORPAY_KEY_ID !== 'your_razorpay_key_id' &&
  process.env.RAZORPAY_KEY_SECRET &&
  process.env.RAZORPAY_KEY_SECRET !== 'your_razorpay_key_secret'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { items, shipping_address, user_id } = body

    if (!items?.length) {
      return NextResponse.json({ error: 'No items provided' }, { status: 400 })
    }

    // Verify user auth
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user || user.id !== user_id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const admin = createAdminClient()

    // Server-side: fetch products to validate prices and stock
    const productIds: string[] = items.map((i: { product_id: string }) => i.product_id)
    const { data: products, error: productsError } = await admin
      .from('products')
      .select('id, name, price, stock_quantity, sku, is_active')
      .in('id', productIds)

    if (productsError || !products) {
      return NextResponse.json({ error: 'Failed to fetch products' }, { status: 500 })
    }

    // Validate each item
    const orderItems = []
    let subtotal = 0

    for (const item of items) {
      const product = products.find((p: { id: string }) => p.id === item.product_id)
      if (!product) {
        return NextResponse.json({ error: `Product not found: ${item.product_id}` }, { status: 400 })
      }
      if (!product.is_active) {
        return NextResponse.json({ error: `Product no longer available: ${product.name}` }, { status: 400 })
      }
      if (product.stock_quantity < item.quantity) {
        return NextResponse.json(
          { error: `Insufficient stock for ${product.name}. Available: ${product.stock_quantity}` },
          { status: 400 }
        )
      }

      const lineTotal = product.price * item.quantity
      subtotal += lineTotal

      orderItems.push({
        product_id: product.id,
        product_name: product.name,
        sku: product.sku,
        quantity: item.quantity,
        unit_price: product.price,
        total_price: lineTotal,
      })
    }

    const shippingAmount = subtotal >= SHIPPING_THRESHOLD ? 0 : SHIPPING_COST
    const taxAmount = Math.round(subtotal * TAX_RATE)
    const totalAmount = subtotal + shippingAmount + taxAmount
    const orderNumber = generateOrderNumber()

    // Create order
    const { data: order, error: orderError } = await admin
      .from('orders')
      .insert({
        user_id,
        order_number: orderNumber,
        subtotal,
        shipping_amount: shippingAmount,
        tax_amount: taxAmount,
        discount_amount: 0,
        total_amount: totalAmount,
        currency: 'INR',
        status: 'PENDING',
        payment_status: 'PENDING',
        shipping_address_snapshot: shipping_address,
        // Keep flat fields for backward compat
        shipping_name: shipping_address.full_name,
        shipping_phone: shipping_address.phone,
        shipping_address: shipping_address.address_line1 +
          (shipping_address.address_line2 ? ', ' + shipping_address.address_line2 : ''),
        shipping_city: shipping_address.city,
        shipping_state: shipping_address.state,
        shipping_pincode: shipping_address.postal_code,
      })
      .select()
      .single()

    if (orderError || !order) {
      return NextResponse.json({ error: 'Failed to create order' }, { status: 500 })
    }

    // Insert order items
    const { error: itemsError } = await admin
      .from('order_items')
      .insert(orderItems.map((item) => ({ ...item, order_id: order.id })))

    if (itemsError) {
      // Rollback order
      await admin.from('orders').delete().eq('id', order.id)
      return NextResponse.json({ error: 'Failed to create order items' }, { status: 500 })
    }

    // Create Razorpay order (skip if keys not configured — dev/test mode)
    let razorpayOrder: { id: string; amount: number; currency: string }

    if (razorpayConfigured) {
      const Razorpay = (await import('razorpay')).default
      const razorpay = new Razorpay({
        key_id: process.env.RAZORPAY_KEY_ID!,
        key_secret: process.env.RAZORPAY_KEY_SECRET!,
      })
      razorpayOrder = await razorpay.orders.create({
        amount: Math.round(totalAmount * 100),
        currency: 'INR',
        receipt: orderNumber,
        notes: { order_id: order.id, user_id },
      }) as { id: string; amount: number; currency: string }
    } else {
      // Dev fallback: synthetic order ID so the client can still proceed
      razorpayOrder = {
        id: `dev_order_${order.id}`,
        amount: Math.round(totalAmount * 100),
        currency: 'INR',
      }
    }

    // Store payment record
    await admin.from('payments').insert({
      order_id: order.id,
      razorpay_order_id: razorpayOrder.id,
      amount: totalAmount,
      currency: 'INR',
      status: 'PENDING',
    })

    return NextResponse.json({
      id: order.id,
      order_number: orderNumber,
      total_amount: totalAmount,
      razorpay_order: razorpayOrder,
    })
  } catch (err) {
    console.error('[POST /api/orders]', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
