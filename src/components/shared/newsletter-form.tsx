'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { toast } from '@/hooks/use-toast'

export function NewsletterForm() {
  const [email, setEmail] = useState('')
  const [submitted, setSubmitted] = useState(false)

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!email.trim()) return
    // TODO: wire up to your email provider (Resend, Mailchimp, etc.)
    setSubmitted(true)
    setEmail('')
    toast({ title: 'Subscribed!', description: 'Thanks for joining.', variant: 'success' })
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto"
    >
      <input
        type="email"
        placeholder="Your email address"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        required
        disabled={submitted}
        className="flex-1 h-11 px-4 rounded-lg text-stone-900 text-sm focus:outline-none focus:ring-2 focus:ring-white/50 disabled:opacity-60"
      />
      <Button
        type="submit"
        disabled={submitted}
        className="h-11 bg-white text-amber-800 hover:bg-amber-50 font-semibold px-6 disabled:opacity-60"
      >
        {submitted ? 'Subscribed ✓' : 'Subscribe'}
      </Button>
    </form>
  )
}
