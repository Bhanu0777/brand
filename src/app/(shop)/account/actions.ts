'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'

async function getAuthUser() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Unauthorized')
  return user
}

export async function updateProfile(formData: FormData) {
  const user = await getAuthUser()
  const supabase = await createClient()

  const { error } = await supabase
    .from('profiles')
    .update({
      full_name: formData.get('full_name') as string,
      phone: formData.get('phone') as string || null,
    })
    .eq('id', user.id)

  if (error) throw new Error(error.message)
  revalidatePath('/account/profile')
}

export async function createAddress(formData: FormData) {
  const user = await getAuthUser()
  const admin = createAdminClient()

  const isDefault = formData.get('is_default') === 'true'

  // If setting as default, clear other defaults first
  if (isDefault) {
    await admin
      .from('addresses')
      .update({ is_default: false })
      .eq('user_id', user.id)
  }

  const { error } = await admin.from('addresses').insert({
    user_id: user.id,
    full_name: formData.get('full_name') as string,
    phone: formData.get('phone') as string,
    address_line1: formData.get('address_line1') as string,
    address_line2: formData.get('address_line2') as string || null,
    city: formData.get('city') as string,
    state: formData.get('state') as string,
    postal_code: formData.get('postal_code') as string,
    country: formData.get('country') as string || 'India',
    is_default: isDefault,
  })

  if (error) throw new Error(error.message)
  revalidatePath('/account/addresses')
}

export async function deleteAddress(addressId: string) {
  const user = await getAuthUser()
  const supabase = await createClient()

  await supabase
    .from('addresses')
    .delete()
    .eq('id', addressId)
    .eq('user_id', user.id)

  revalidatePath('/account/addresses')
}

export async function setDefaultAddress(addressId: string) {
  const user = await getAuthUser()
  const admin = createAdminClient()

  // Clear all defaults for this user
  await admin
    .from('addresses')
    .update({ is_default: false })
    .eq('user_id', user.id)

  // Set new default
  await admin
    .from('addresses')
    .update({ is_default: true })
    .eq('id', addressId)
    .eq('user_id', user.id)

  revalidatePath('/account/addresses')
}
