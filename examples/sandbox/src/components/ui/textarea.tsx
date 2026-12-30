import type { ComponentProps } from 'react'
import { cn } from '@/utilities/ui'

export function Textarea({ className, ...props }: ComponentProps<'textarea'>) {
  return (
    <textarea
      className={cn(
        'w-full rounded-lg border border-input bg-background p-3 text-base sm:text-sm',
        className,
      )}
      {...props}
    />
  )
}
