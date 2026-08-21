'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createAdminClient } from '@/lib/supabase/admin'
import { createClient } from '@/lib/supabase/server'
import { slugify, generateOrderNumber } from '@/utils/format'

async function assertAdmin() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Unauthorized')
  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()
  if (profile?.role !== 'admin') throw new Error('Forbidden')
  return user
}

export async function toggleProductActive(productId: string, currentlyActive: boolean) {
  await assertAdmin()
  const admin = createAdminClient()
  await admin
    .from('products')
    .update({ is_active: !currentlyActive })
    .eq('id', productId)
  revalidatePath('/admin/products')
}

export async function createProduct(formData: FormData) {
  await assertAdmin()
  const admin = createAdminClient()

  const name = formData.get('name') as string
  const slug = slugify(name) + '-' + Date.now().toString(36)

  const { data, error } = await admin
    .from('products')
    .insert({
      name,
      slug,
      description: formData.get('description') as string || null,
      price: Number(formData.get('price')),
      compare_price: formData.get('compare_price') ? Number(formData.get('compare_price')) : null,
      sku: formData.get('sku') as string,
      stock_quantity: Number(formData.get('stock_quantity')),
      low_stock_threshold: Number(formData.get('low_stock_threshold') || 5),
      category_id: formData.get('category_id') as string || null,
      materials: formData.get('materials') as string || null,
      dimensions: formData.get('dimensions') as string || null,
      weight: formData.get('weight') as string || null,
      care_instructions: formData.get('care_instructions') as string || null,
      is_active: formData.get('is_active') === 'true',
    })
    .select()
    .single()

  if (error) throw new Error(error.message)

  revalidatePath('/admin/products')
  revalidatePath('/shop')
  redirect(`/admin/products/${data.id}`)
}

export async function updateProduct(productId: string, formData: FormData) {
  await assertAdmin()
  const admin = createAdminClient()

  const { error } = await admin
    .from('products')
    .update({
      name: formData.get('name') as string,
      description: formData.get('description') as string || null,
      price: Number(formData.get('price')),
      compare_price: formData.get('compare_price') ? Number(formData.get('compare_price')) : null,
      sku: formData.get('sku') as string,
      stock_quantity: Number(formData.get('stock_quantity')),
      low_stock_threshold: Number(formData.get('low_stock_threshold') || 5),
      category_id: formData.get('category_id') as string || null,
      materials: formData.get('materials') as string || null,
      dimensions: formData.get('dimensions') as string || null,
      weight: formData.get('weight') as string || null,
      care_instructions: formData.get('care_instructions') as string || null,
      is_active: formData.get('is_active') === 'true',
    })
    .eq('id', productId)

  if (error) throw new Error(error.message)

  revalidatePath('/admin/products')
  revalidatePath('/shop')
  redirect('/admin/products')
}

export async function updateOrderStatus(orderId: string, status: string) {
  await assertAdmin()
  const admin = createAdminClient()
  await admin.from('orders').update({ status }).eq('id', orderId)
  revalidatePath('/admin/orders')
  revalidatePath(`/admin/orders/${orderId}`)
}

/** Server Action bound to a specific orderId, receives status from FormData */
export async function updateOrderStatusFromForm(orderId: string, formData: FormData) {
  const status = formData.get('status') as string
  await updateOrderStatus(orderId, status)
}

export async function createCategory(formData: FormData) {
  await assertAdmin()
  const admin = createAdminClient()

  const name = formData.get('name') as string
  const slug = slugify(name)

  const { error } = await admin.from('categories').insert({
    name,
    slug,
    description: formData.get('description') as string || null,
    is_active: formData.get('is_active') === 'true',
  })

  if (error) throw new Error(error.message)

  revalidatePath('/admin/categories')
  revalidatePath('/shop')
  redirect('/admin/categories')
}

export async function updateCategory(categoryId: string, formData: FormData) {
  await assertAdmin()
  const admin = createAdminClient()

  const { error } = await admin.from('categories').update({
    name: formData.get('name') as string,
    description: formData.get('description') as string || null,
    is_active: formData.get('is_active') === 'true',
  }).eq('id', categoryId)

  if (error) throw new Error(error.message)

  revalidatePath('/admin/categories')
  revalidatePath('/shop')
  redirect('/admin/categories')
}

// Keep generateOrderNumber import used
void generateOrderNumber
