import katex from 'katex'
import 'katex/dist/katex.min.css'
import React from 'react'

import type { MathBlock as MathBlockData } from '@/payload-types'

import { cn } from '@/utilities/ui'

type Props = Omit<MathBlockData, 'id'> & {
  id?: string | number | null
  className?: string
  disableInnerContainer?: boolean
}

function typeset(latex: string) {
  try {
    return katex.renderToString(latex, {
      displayMode: true,
      output: 'htmlAndMathml',
      trust: false,
      strict: 'error',
      throwOnError: true,
      maxExpand: 500,
      maxSize: 10,
    })
  } catch {
    // Parse errors can include unescaped input. Only successful KaTeX output is HTML.
    return null
  }
}

export const MathBlock: React.FC<Props> = ({
  caption,
  className,
  disableInnerContainer,
  id,
  latex,
}) => {
  if (typeof latex !== 'string' || !latex.trim()) return null
  const equation = latex.length <= 4096 ? typeset(latex) : null

  return (
    <figure
      className={cn(
        'not-prose my-8 min-w-0 text-foreground',
        !disableInnerContainer && 'mx-auto max-w-3xl',
        className,
      )}
      id={id != null ? `block-${id}` : undefined}
    >
      <div
        aria-label="Equation"
        className="overflow-x-auto rounded-panel border border-border bg-card px-6 py-4 text-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        dir="ltr"
        role="region"
        tabIndex={0}
      >
        {equation ? (
          <div className="min-w-max" dangerouslySetInnerHTML={{ __html: equation }} />
        ) : (
          <pre className="min-w-max">
            <code>{latex.length <= 4096 ? latex : 'Equation exceeds 4096 characters.'}</code>
          </pre>
        )}
      </div>
      {caption ? (
        <figcaption className="mt-3 break-words text-center text-sm leading-6 text-muted-foreground">
          {caption}
        </figcaption>
      ) : null}
    </figure>
  )
}
