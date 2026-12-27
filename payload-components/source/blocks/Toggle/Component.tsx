import React from 'react'

import type { ToggleBlock as ToggleBlockData } from '@/payload-types'
import { cn } from '@/utilities/ui'

type Props = ToggleBlockData & {
  id?: string | null
  className?: string
  disableInnerContainer?: boolean
}

export const ToggleBlock: React.FC<Props> = ({
  body,
  className,
  disableInnerContainer = true,
  id,
  initiallyOpen,
  summary,
}) => {
  if (!summary?.trim() || !body?.trim()) return null

  return (
    <details
      className={cn(
        'not-prose my-6 break-words rounded-lg border border-border bg-card text-foreground',
        !disableInnerContainer && 'container',
        className,
      )}
      id={id ? `block-${id}` : undefined}
      open={initiallyOpen ?? false}
    >
      <summary className="cursor-pointer rounded-lg px-5 py-4 text-base font-semibold marker:text-brand hover:bg-muted/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
        <span className="ps-2">{summary}</span>
      </summary>
      <p className="whitespace-pre-line px-5 pb-5 text-base leading-7 text-muted-foreground">
        {body}
      </p>
    </details>
  )
}
