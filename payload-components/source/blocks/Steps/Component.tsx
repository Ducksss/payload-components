import React from 'react'

import type { StepsBlock as StepsBlockData } from '@/payload-types'
import { cn } from '@/utilities/ui'

type Props = StepsBlockData & {
  id?: string | null
  className?: string
  disableInnerContainer?: boolean
}

export const StepsBlock: React.FC<Props> = ({
  className,
  disableInnerContainer = true,
  id,
  steps,
}) => {
  const instructions = steps?.filter((step) => step?.title?.trim() && step.body?.trim())
  if (!instructions?.length) return null

  return (
    <ol
      className={cn(
        'not-prose my-8 list-none break-words text-foreground',
        !disableInnerContainer && 'container',
        className,
      )}
      id={id ? `block-${id}` : undefined}
      role="list"
    >
      {instructions.map((step, index) => (
        <li className="flex gap-4 sm:gap-5" key={step.id ?? index}>
          <div aria-hidden="true" className="flex shrink-0 flex-col items-center">
            <span className="grid size-9 place-items-center rounded-full bg-foreground font-mono text-sm font-medium text-background">
              {index + 1}
            </span>
            {index < instructions.length - 1 && <span className="my-2 w-px flex-1 bg-border" />}
          </div>
          <div className="min-w-0 pt-1 pb-7">
            <p className="text-lg font-semibold leading-7">{step.title}</p>
            <p className="mt-1.5 whitespace-pre-line text-base leading-7 text-muted-foreground">
              {step.body}
            </p>
          </div>
        </li>
      ))}
    </ol>
  )
}
