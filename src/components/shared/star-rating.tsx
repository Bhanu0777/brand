import { Star } from 'lucide-react'
import { cn } from '@/utils/cn'

interface StarRatingProps {
  rating: number
  maxRating?: number
  size?: 'sm' | 'md' | 'lg'
  showValue?: boolean
  className?: string
}

export function StarRating({
  rating,
  maxRating = 5,
  size = 'md',
  showValue = false,
  className,
}: StarRatingProps) {
  const sizes = { sm: 'h-3 w-3', md: 'h-4 w-4', lg: 'h-5 w-5' }

  return (
    <div className={cn('flex items-center gap-1', className)}>
      <div className="flex items-center gap-0.5">
        {Array.from({ length: maxRating }).map((_, i) => {
          const fill = Math.min(1, Math.max(0, rating - i))
          return (
            <div key={i} className="relative">
              <Star className={cn(sizes[size], 'text-stone-200 fill-stone-200')} />
              {fill > 0 && (
                <div
                  className="absolute inset-0 overflow-hidden"
                  style={{ width: `${fill * 100}%` }}
                >
                  <Star className={cn(sizes[size], 'text-amber-400 fill-amber-400')} />
                </div>
              )}
            </div>
          )
        })}
      </div>
      {showValue && (
        <span className="text-sm font-medium text-stone-700">
          {rating.toFixed(1)}
        </span>
      )}
    </div>
  )
}
