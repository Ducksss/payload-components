import type { ComponentProps } from 'react'
import { cn } from '@/utilities/ui'

type Props = ComponentProps<'span'> & { variant?: 'default' | 'outline' | 'secondary' }
export function Badge({ className, variant = 'default', ...props }: Props) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full border px-2 py-1 text-xs font-medium',
        variant === 'default' && 'border-transparent bg-primary text-primary-foreground',
        variant === 'secondary' && 'border-transparent bg-muted text-muted-foreground',
        className,
      )}
      {...props}
    />
  )
}
