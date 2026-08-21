import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { AddressesView } from '@/components/account/addresses-view'

export const metadata: Metadata = { title: 'My Addresses' }

export default async function AddressesPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login?redirectTo=/account/addresses')

  const { data: addresses } = await supabase
    .from('addresses')
    .select('*')
    .eq('user_id', user.id)
    .order('is_default', { ascending: false })

  return (
    <div className="bg-[#FDFAF6] min-h-screen">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 max-w-2xl">
        <h1 className="text-2xl sm:text-3xl font-bold text-stone-900 mb-8">My Addresses</h1>
        <AddressesView addresses={addresses ?? []} userId={user.id} />
      </div>
    </div>
  )
}
