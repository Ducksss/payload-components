import type { ComponentProps } from 'react'
import { cn } from '@/utilities/ui'

export function Input({ className, ...props }: ComponentProps<'input'>) {
  return (
    <input
      className={cn(
        'h-11 w-full rounded-lg border border-input bg-background px-3 text-base sm:text-sm',
        className,
      )}
      {...props}
    />
  )
}
