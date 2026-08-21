'use client'

import { useTransition, useState } from 'react'
import { MapPin, Plus, Trash2, Star, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { createAddress, deleteAddress, setDefaultAddress } from '@/app/(shop)/account/actions'
import { toast } from '@/hooks/use-toast'
import type { Address } from '@/types'

interface AddressesViewProps {
  addresses: Address[]
  userId: string
}

export function AddressesView({ addresses }: AddressesViewProps) {
  const [isPending, startTransition] = useTransition()
  const [showForm, setShowForm] = useState(addresses.length === 0)

  function handleDelete(id: string) {
    startTransition(async () => {
      await deleteAddress(id)
      toast({ title: 'Address removed', variant: 'success' })
    })
  }

  function handleSetDefault(id: string) {
    startTransition(async () => {
      await setDefaultAddress(id)
      toast({ title: 'Default address updated', variant: 'success' })
    })
  }

  async function handleAddAddress(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)
    startTransition(async () => {
      try {
        await createAddress(formData)
        toast({ title: 'Address saved', variant: 'success' })
        setShowForm(false)
        ;(e.target as HTMLFormElement).reset()
      } catch (err) {
        toast({
          title: 'Error',
          description: err instanceof Error ? err.message : 'Could not save address',
          variant: 'destructive',
        })
      }
    })
  }

  return (
    <div className="space-y-6">
      {/* Saved addresses */}
      {addresses.length > 0 && (
        <div className="space-y-3">
          {addresses.map((addr) => (
            <Card key={addr.id} className={addr.is_default ? 'border-amber-300' : ''}>
              <CardContent className="pt-4 pb-4 flex items-start justify-between gap-4">
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-lg bg-stone-50 mt-0.5">
                    <MapPin className="h-4 w-4 text-stone-500" />
                  </div>
                  <div className="text-sm space-y-0.5">
                    <div className="flex items-center gap-2">
                      <p className="font-semibold text-stone-900">{addr.full_name}</p>
                      {addr.is_default && (
                        <Badge variant="warning" className="text-xs">Default</Badge>
                      )}
                    </div>
                    <p className="text-stone-600">{addr.phone}</p>
                    <p className="text-stone-600">
                      {addr.address_line1}
                      {addr.address_line2 ? `, ${addr.address_line2}` : ''}
                    </p>
                    <p className="text-stone-600">
                      {addr.city}, {addr.state} {addr.postal_code}
                    </p>
                    <p className="text-stone-400">{addr.country}</p>
                  </div>
                </div>

                <div className="flex flex-col gap-2 shrink-0">
                  {!addr.is_default && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleSetDefault(addr.id)}
                      disabled={isPending}
                      className="gap-1.5 h-7 text-xs"
                    >
                      <Star className="h-3 w-3" /> Set default
                    </Button>
                  )}
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDelete(addr.id)}
                    disabled={isPending}
                    className="gap-1.5 h-7 text-xs text-red-500 hover:text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="h-3 w-3" /> Remove
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Add new address */}
      {!showForm ? (
        <Button
          variant="outline"
          onClick={() => setShowForm(true)}
          className="gap-2 w-full border-dashed"
        >
          <Plus className="h-4 w-4" /> Add New Address
        </Button>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Plus className="h-4 w-4" /> New Address
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleAddAddress} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="full_name">Full Name *</Label>
                  <Input id="full_name" name="full_name" placeholder="Priya Sharma" required />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="phone">Phone *</Label>
                  <Input id="phone" name="phone" placeholder="+91 98765 43210" required />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="address_line1">Address Line 1 *</Label>
                <Input id="address_line1" name="address_line1" placeholder="House no., Street" required />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="address_line2">Address Line 2</Label>
                <Input id="address_line2" name="address_line2" placeholder="Apartment, Suite (optional)" />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="city">City *</Label>
                  <Input id="city" name="city" placeholder="Bangalore" required />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="state">State *</Label>
                  <Input id="state" name="state" placeholder="Karnataka" required />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="postal_code">Postal Code *</Label>
                  <Input id="postal_code" name="postal_code" placeholder="560001" required />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="country">Country</Label>
                  <Input id="country" name="country" defaultValue="India" />
                </div>
              </div>

              <div className="flex items-center gap-2">
                <input type="checkbox" id="is_default" name="is_default" value="true" className="rounded" />
                <Label htmlFor="is_default" className="cursor-pointer">Set as default address</Label>
              </div>

              <div className="flex gap-3 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowForm(false)}
                  disabled={isPending}
                >
                  Cancel
                </Button>
                <Button type="submit" variant="amber" disabled={isPending} className="gap-2">
                  {isPending
                    ? <><Loader2 className="h-4 w-4 animate-spin" /> Saving…</>
                    : 'Save Address'
                  }
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
