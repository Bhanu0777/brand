import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { CheckoutForm } from '@/components/checkout/checkout-form'
import { createClient } from '@/lib/supabase/server'

export const metadata: Metadata = {
  title: 'Checkout',
  description: 'Complete your order securely.',
}

export default async function CheckoutPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/auth/login?redirectTo=/checkout')
  }

  // Fetch saved addresses
  const { data: addresses } = await supabase
    .from('addresses')
    .select('*')
    .eq('user_id', user.id)
    .order('is_default', { ascending: false })

  const { data: profile } = await supabase
    .from('profiles')
    .select('full_name, email, phone')
    .eq('id', user.id)
    .single()

  return (
    <div className="bg-[#FDFAF6] min-h-screen">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 max-w-5xl">
        <h1 className="text-2xl sm:text-3xl font-bold text-stone-900 mb-8">Checkout</h1>
        <CheckoutForm
          addresses={addresses || []}
          profile={profile || null}
          userId={user.id}
        />
      </div>
    </div>
  )
}
