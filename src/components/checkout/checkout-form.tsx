'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Loader2, CreditCard, MapPin, User, Package, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { useCart } from '@/hooks/use-cart'
import { toast } from '@/hooks/use-toast'
import { formatPrice } from '@/utils/format'
import type { Address } from '@/types'
import Image from 'next/image'

declare global {
  interface Window {
    Razorpay: new (options: RazorpayOptions) => RazorpayInstance
  }
}
interface RazorpayOptions {
  key: string
  amount: number
  currency: string
  name: string
  description: string
  order_id: string
  handler: (response: RazorpayResponse) => void
  prefill?: { name?: string; email?: string; contact?: string }
  theme?: { color?: string }
  modal?: { ondismiss?: () => void }
}
interface RazorpayResponse {
  razorpay_payment_id: string
  razorpay_order_id: string
  razorpay_signature: string
}
interface RazorpayInstance {
  open: () => void
}

const addressSchema = z.object({
  full_name: z.string().min(2, 'Name required'),
  email: z.string().email('Valid email required'),
  phone: z.string().min(10, 'Valid phone required').max(15),
  address_line1: z.string().min(5, 'Address required'),
  address_line2: z.string().optional(),
  city: z.string().min(2, 'City required'),
  state: z.string().min(2, 'State required'),
  postal_code: z.string().min(4, 'Postal code required').max(10),
  country: z.string().min(1, 'Country required'),
})

type AddressForm = z.infer<typeof addressSchema>

interface CheckoutFormProps {
  addresses: Address[]
  profile: { full_name: string | null; email: string | null; phone: string | null } | null
  userId: string
}

const SHIPPING_THRESHOLD = 999
const SHIPPING_COST = 99
const TAX_RATE = 0.05
const STEPS = ['Customer Info', 'Shipping Address', 'Order Summary', 'Payment']

export function CheckoutForm({ addresses, profile, userId }: CheckoutFormProps) {
  const router = useRouter()
  const cart = useCart()
  const [step, setStep] = useState(0)
  const [isProcessing, setIsProcessing] = useState(false)
  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(
    addresses.find((a) => a.is_default)?.id || addresses[0]?.id || null
  )
  const [useNewAddress, setUseNewAddress] = useState(addresses.length === 0)

  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors },
  } = useForm<AddressForm>({
    resolver: zodResolver(addressSchema),
    defaultValues: {
      full_name: profile?.full_name || '',
      email: profile?.email || '',
      phone: profile?.phone || '',
      country: 'India',
    },
  })

  const items = cart.items
  const subtotal = cart.subtotal()
  const shippingFree = subtotal >= SHIPPING_THRESHOLD
  const shipping = shippingFree ? 0 : SHIPPING_COST
  const tax = Math.round(subtotal * TAX_RATE)
  const total = subtotal + shipping + tax

  if (items.length === 0) {
    router.push('/cart')
    return null
  }

  const getShippingAddress = () => {
    if (!useNewAddress && selectedAddressId) {
      const addr = addresses.find((a) => a.id === selectedAddressId)
      if (addr) return addr
    }
    const vals = getValues()
    return {
      full_name: vals.full_name,
      phone: vals.phone,
      address_line1: vals.address_line1,
      address_line2: vals.address_line2 || null,
      city: vals.city,
      state: vals.state,
      postal_code: vals.postal_code,
      country: vals.country || 'India',
    }
  }

  const loadRazorpay = (): Promise<boolean> => {
    return new Promise((resolve) => {
      if (window.Razorpay) return resolve(true)
      const script = document.createElement('script')
      script.src = 'https://checkout.razorpay.com/v1/checkout.js'
      script.onload = () => resolve(true)
      script.onerror = () => resolve(false)
      document.body.appendChild(script)
    })
  }

  const handlePayment = async () => {
    setIsProcessing(true)

    try {
      const loaded = await loadRazorpay()
      if (!loaded) throw new Error('Payment gateway failed to load. Please try again.')

      const shippingAddr = getShippingAddress()

      // Create order on server
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: items.map((i) => ({ product_id: i.product_id, quantity: i.quantity })),
          shipping_address: shippingAddr,
          user_id: userId,
        }),
      })

      const orderData = await res.json()
      if (!res.ok) throw new Error(orderData.error || 'Failed to create order')

      const options: RazorpayOptions = {
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID!,
        amount: orderData.razorpay_order.amount,
        currency: orderData.razorpay_order.currency,
        name: 'HomemadeGoods',
        description: `Order #${orderData.order_number}`,
        order_id: orderData.razorpay_order.id,
        handler: async (response: RazorpayResponse) => {
          // Verify payment server-side
          const verifyRes = await fetch('/api/payments/verify', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              order_id: orderData.id,
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            }),
          })

          const verifyData = await verifyRes.json()

          if (verifyRes.ok && verifyData.success) {
            cart.clearCart()
            router.push(`/orders/${orderData.id}?confirmed=true`)
          } else {
            toast({
              title: 'Payment verification failed',
              description: 'Payment could not be completed. Your order has not been confirmed.',
              variant: 'destructive',
            })
            router.push(`/orders/${orderData.id}`)
          }
        },
        prefill: {
          name: typeof shippingAddr.full_name === 'string' ? shippingAddr.full_name : '',
          email: profile?.email || '',
          contact: typeof shippingAddr.phone === 'string' ? shippingAddr.phone : '',
        },
        theme: { color: '#92400e' },
        modal: {
          ondismiss: () => {
            setIsProcessing(false)
            toast({
              title: 'Payment cancelled',
              description: 'You can retry the payment from your orders page.',
            })
            router.push(`/orders/${orderData.id}`)
          },
        },
      }

      const rzp = new window.Razorpay(options)
      rzp.open()
    } catch (err) {
      toast({
        title: 'Checkout failed',
        description: err instanceof Error ? err.message : 'Something went wrong.',
        variant: 'destructive',
      })
      setIsProcessing(false)
    }
  }

  return (
    <div>
      {/* Step indicators */}
      <div className="flex items-center gap-2 mb-8 overflow-x-auto pb-2">
        {STEPS.map((s, i) => (
          <div key={s} className="flex items-center gap-2 shrink-0">
            <div
              className={`flex items-center gap-2 text-sm font-medium transition-colors ${
                i === step ? 'text-stone-900' : i < step ? 'text-amber-700' : 'text-stone-400'
              }`}
            >
              <span
                className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold border-2 transition-colors ${
                  i < step
                    ? 'bg-amber-700 border-amber-700 text-white'
                    : i === step
                    ? 'border-stone-900 text-stone-900'
                    : 'border-stone-300 text-stone-400'
                }`}
              >
                {i < step ? '✓' : i + 1}
              </span>
              <span className="hidden sm:block">{s}</span>
            </div>
            {i < STEPS.length - 1 && <ChevronRight className="h-4 w-4 text-stone-300 shrink-0" />}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          {/* Step 0: Customer Info */}
          {step === 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="h-5 w-5 text-amber-700" />
                  Customer Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label>Full Name</Label>
                    <Input placeholder="Priya Sharma" {...register('full_name')} />
                    {errors.full_name && <p className="text-xs text-red-500">{errors.full_name.message}</p>}
                  </div>
                  <div className="space-y-1.5">
                    <Label>Phone</Label>
                    <Input placeholder="+91 98765 43210" {...register('phone')} />
                    {errors.phone && <p className="text-xs text-red-500">{errors.phone.message}</p>}
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label>Email</Label>
                  <Input type="email" placeholder="you@example.com" {...register('email')} />
                  {errors.email && <p className="text-xs text-red-500">{errors.email.message}</p>}
                </div>
                <Button
                  variant="amber"
                  className="w-full"
                  onClick={handleSubmit(() => setStep(1))}
                >
                  Continue to Address →
                </Button>
              </CardContent>
            </Card>
          )}

          {/* Step 1: Address */}
          {step === 1 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MapPin className="h-5 w-5 text-amber-700" />
                  Shipping Address
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Saved addresses */}
                {addresses.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-sm font-medium text-stone-700">Saved Addresses</p>
                    {addresses.map((addr) => (
                      <label
                        key={addr.id}
                        className={`flex items-start gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${
                          selectedAddressId === addr.id && !useNewAddress
                            ? 'border-amber-500 bg-amber-50'
                            : 'border-stone-200 hover:border-stone-300'
                        }`}
                      >
                        <input
                          type="radio"
                          name="address"
                          checked={selectedAddressId === addr.id && !useNewAddress}
                          onChange={() => {
                            setSelectedAddressId(addr.id)
                            setUseNewAddress(false)
                          }}
                          className="mt-1"
                        />
                        <div className="text-sm">
                          <p className="font-medium">{addr.full_name}</p>
                          <p className="text-stone-500">
                            {addr.address_line1}, {addr.city}, {addr.state} {addr.postal_code}
                          </p>
                          <p className="text-stone-500">{addr.phone}</p>
                        </div>
                      </label>
                    ))}
                    <button
                      type="button"
                      onClick={() => setUseNewAddress(true)}
                      className={`w-full flex items-center gap-2 p-3 rounded-lg border text-sm transition-colors ${
                        useNewAddress
                          ? 'border-amber-500 bg-amber-50 text-amber-800'
                          : 'border-dashed border-stone-300 text-stone-500 hover:border-stone-400'
                      }`}
                    >
                      + Add new address
                    </button>
                  </div>
                )}

                {/* New address form */}
                {(useNewAddress || addresses.length === 0) && (
                  <div className="space-y-4 pt-2">
                    <div className="space-y-1.5">
                      <Label>Address Line 1</Label>
                      <Input placeholder="House no., Street name" {...register('address_line1')} />
                      {errors.address_line1 && <p className="text-xs text-red-500">{errors.address_line1.message}</p>}
                    </div>
                    <div className="space-y-1.5">
                      <Label>Address Line 2 (optional)</Label>
                      <Input placeholder="Apartment, Suite, etc." {...register('address_line2')} />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <Label>City</Label>
                        <Input placeholder="Bangalore" {...register('city')} />
                        {errors.city && <p className="text-xs text-red-500">{errors.city.message}</p>}
                      </div>
                      <div className="space-y-1.5">
                        <Label>State</Label>
                        <Input placeholder="Karnataka" {...register('state')} />
                        {errors.state && <p className="text-xs text-red-500">{errors.state.message}</p>}
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <Label>Postal Code</Label>
                        <Input placeholder="560001" {...register('postal_code')} />
                        {errors.postal_code && <p className="text-xs text-red-500">{errors.postal_code.message}</p>}
                      </div>
                      <div className="space-y-1.5">
                        <Label>Country</Label>
                        <Input placeholder="India" {...register('country')} />
                      </div>
                    </div>
                  </div>
                )}

                <div className="flex gap-3 pt-2">
                  <Button variant="outline" onClick={() => setStep(0)} className="flex-1">← Back</Button>
                  <Button
                    variant="amber"
                    className="flex-1"
                    onClick={handleSubmit(() => setStep(2), () => {
                      if (!useNewAddress && selectedAddressId) setStep(2)
                    })}
                  >
                    Review Order →
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Step 2: Order Summary */}
          {step === 2 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Package className="h-5 w-5 text-amber-700" />
                  Order Summary
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {items.map((item) => (
                  <div key={item.product_id} className="flex items-center gap-3">
                    <div className="relative w-12 h-12 rounded-lg overflow-hidden bg-stone-100 shrink-0">
                      {item.product.images?.[0]?.url ? (
                        <Image src={item.product.images[0].url} alt={item.product.name} fill className="object-cover" sizes="48px" />
                      ) : null}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{item.product.name}</p>
                      <p className="text-xs text-stone-400">Qty: {item.quantity}</p>
                    </div>
                    <p className="text-sm font-semibold shrink-0">{formatPrice(item.product.price * item.quantity)}</p>
                  </div>
                ))}

                <Separator />

                {/* Shipping address preview */}
                {(() => {
                  const addr = getShippingAddress()
                  return (
                    <div className="text-sm text-stone-600 space-y-0.5">
                      <p className="font-medium text-stone-900">Shipping to:</p>
                      <p>{addr.full_name} · {addr.phone}</p>
                      <p>{addr.address_line1}{addr.address_line2 ? `, ${addr.address_line2}` : ''}</p>
                      <p>{addr.city}, {addr.state} {addr.postal_code}</p>
                    </div>
                  )
                })()}

                <div className="flex gap-3 pt-2">
                  <Button variant="outline" onClick={() => setStep(1)} className="flex-1">← Back</Button>
                  <Button variant="amber" className="flex-1" onClick={() => setStep(3)}>
                    Proceed to Payment →
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Step 3: Payment */}
          {step === 3 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CreditCard className="h-5 w-5 text-amber-700" />
                  Secure Payment
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="rounded-lg bg-stone-50 p-4 text-sm text-stone-600 space-y-1.5">
                  <p className="font-medium text-stone-900">Powered by Razorpay</p>
                  <p>Supports UPI, Cards, Net Banking, and Wallets.</p>
                  <p>Your payment information is encrypted and secure.</p>
                </div>

                <div className="flex gap-3">
                  <Button variant="outline" onClick={() => setStep(2)} className="flex-1" disabled={isProcessing}>
                    ← Back
                  </Button>
                  <Button
                    variant="amber"
                    className="flex-1"
                    size="lg"
                    onClick={handlePayment}
                    disabled={isProcessing}
                  >
                    {isProcessing ? (
                      <><Loader2 className="h-4 w-4 animate-spin" /> Processing…</>
                    ) : (
                      <>Pay {formatPrice(total)} →</>
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Order summary sidebar */}
        <div className="lg:col-span-1">
          <Card className="sticky top-24">
            <CardContent className="pt-6 space-y-3">
              <h3 className="font-semibold text-stone-900 mb-4">Price Details</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between text-stone-600">
                  <span>Subtotal</span>
                  <span>{formatPrice(subtotal)}</span>
                </div>
                <div className="flex justify-between text-stone-600">
                  <span>Shipping</span>
                  <span className={shippingFree ? 'text-green-600' : ''}>{shippingFree ? 'FREE' : formatPrice(shipping)}</span>
                </div>
                <div className="flex justify-between text-stone-600">
                  <span>Tax (5%)</span>
                  <span>{formatPrice(tax)}</span>
                </div>
                <Separator />
                <div className="flex justify-between font-bold text-stone-900 text-base">
                  <span>Total</span>
                  <span>{formatPrice(total)}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
