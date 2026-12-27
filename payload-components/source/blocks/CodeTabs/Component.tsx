'use client'

import { Check, Copy } from 'lucide-react'
import React, { useEffect, useId, useState } from 'react'

import type { CodeTabsBlock as CodeTabsBlockData } from '@/payload-types'

import { cn } from '@/utilities/ui'

type Props = Omit<CodeTabsBlockData, 'id'> & {
  id?: string | number | null
  className?: string
  disableInnerContainer?: boolean
}

function CopyCode({ code, language }: { code: string; language: string }) {
  const [status, setStatus] = useState<'idle' | 'pending' | 'copied' | 'failed'>('idle')
  useEffect(() => {
    if (status !== 'copied' && status !== 'failed') return
    const timer = window.setTimeout(() => setStatus('idle'), 2500)
    return () => window.clearTimeout(timer)
  }, [status])

  async function copy() {
    if (status === 'pending') return
    setStatus('pending')
    try {
      await navigator.clipboard.writeText(code)
      setStatus('copied')
    } catch {
      setStatus('failed')
    }
  }

  const Icon = status === 'copied' ? Check : Copy
  return (
    <div className="flex shrink-0 items-center gap-2">
      <span className="text-xs text-muted-foreground" role="status">
        {status === 'copied' ? 'Copied' : status === 'failed' ? 'Copy unavailable' : ''}
      </span>
      <button
        aria-disabled={status === 'pending'}
        aria-label={`Copy ${language} code`}
        className="inline-flex size-9 items-center justify-center rounded-md border border-border bg-background hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        onClick={copy}
        title="Copy code"
        type="button"
      >
        <Icon aria-hidden="true" className="size-4" />
      </button>
    </div>
  )
}

export const CodeTabsBlock: React.FC<Props> = ({
  className,
  disableInnerContainer,
  id,
  tabs,
  title,
}) => {
  const group = useId()
  const [selected, setSelected] = useState(0)
  const examples = (Array.isArray(tabs) ? tabs : []).filter(
    (tab) =>
      typeof tab?.language === 'string' &&
      tab.language.trim() &&
      typeof tab.code === 'string' &&
      tab.code.trim(),
  )
  const active = examples[selected] ? selected : 0
  const example = examples[active]
  if (!example) return null

  function navigate(event: React.KeyboardEvent<HTMLButtonElement>, index: number) {
    const step = getComputedStyle(event.currentTarget).direction === 'rtl' ? -1 : 1
    let next: number
    switch (event.key) {
      case 'ArrowRight':
        next = (index + step + examples.length) % examples.length
        break
      case 'ArrowLeft':
        next = (index - step + examples.length) % examples.length
        break
      case 'Home':
        next = 0
        break
      case 'End':
        next = examples.length - 1
        break
      default:
        return
    }

    event.preventDefault()
    setSelected(next)
    document.getElementById(`${group}-tab-${next}`)?.focus()
  }

  return (
    <figure
      className={cn(
        'not-prose my-8 min-w-0 overflow-hidden rounded-panel border border-border bg-card text-foreground',
        !disableInnerContainer && 'mx-auto max-w-3xl',
        className,
      )}
      id={id != null ? `block-${id}` : undefined}
    >
      <figcaption className="flex flex-wrap items-center justify-between gap-3 px-5 pt-4">
        <span className="min-w-0 break-words font-medium" id={`${group}-title`}>
          {title || 'Code examples'}
        </span>
        <CopyCode code={example.code} key={active} language={example.language} />
      </figcaption>
      <div
        aria-labelledby={`${group}-title`}
        className="flex gap-5 overflow-x-auto px-5 pt-1 text-sm"
        role="tablist"
      >
        {examples.map(({ language }, index) => (
          <button
            aria-controls={`${group}-panel-${index}`}
            aria-selected={active === index}
            className={cn(
              'shrink-0 border-b-2 py-3 font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring',
              active === index
                ? 'border-brand text-foreground'
                : 'border-transparent text-muted-foreground hover:text-foreground',
            )}
            id={`${group}-tab-${index}`}
            key={index}
            onClick={() => setSelected(index)}
            onKeyDown={(event) => navigate(event, index)}
            role="tab"
            tabIndex={active === index ? 0 : -1}
            type="button"
          >
            {language}
          </button>
        ))}
      </div>
      {examples.map(({ code }, index) => (
        <div
          aria-labelledby={`${group}-tab-${index}`}
          className="overflow-x-auto bg-foreground p-5 text-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
          hidden={active !== index}
          id={`${group}-panel-${index}`}
          key={index}
          role="tabpanel"
          tabIndex={0}
        >
          <pre
            className="m-0 whitespace-pre-wrap break-words font-mono text-sm leading-6 sm:whitespace-pre"
            dir="ltr"
          >
            <code>{code}</code>
          </pre>
        </div>
      ))}
    </figure>
  )
}
