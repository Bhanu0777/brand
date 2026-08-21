import type { LucideIcon } from 'lucide-react'
import { PackageSearch } from 'lucide-react'
import { Button } from '@/components/ui/button'
import Link from 'next/link'

interface EmptyStateProps {
  Icon?: LucideIcon
  title?: string
  message?: string
  actionLabel?: string
  actionHref?: string
}

export function EmptyState({
  Icon = PackageSearch,
  title = 'Nothing here yet',
  message = 'No items to display.',
  actionLabel,
  actionHref,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
      <div className="p-4 rounded-full bg-stone-100 mb-4">
        <Icon className="h-8 w-8 text-stone-400" />
      </div>
      <h3 className="text-lg font-semibold text-stone-900 mb-2">{title}</h3>
      <p className="text-stone-500 text-sm max-w-sm mb-6">{message}</p>
      {actionLabel && actionHref && (
        <Link href={actionHref}>
          <Button variant="amber">{actionLabel}</Button>
        </Link>
      )}
    </div>
  )
}
