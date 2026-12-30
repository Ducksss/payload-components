'use client'

import { Check, Copy } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

type Target = { block: string } | { template: string }

export function InstallCommand(target: Target) {
  const prefix =
    'template' in target ? 'npx payload-components add-template ' : 'npx payload-components add '
  const name = 'template' in target ? target.template : target.block
  const command = prefix + name
  const code = useRef<HTMLElement>(null)
  const [notice, setNotice] = useState('')
  useEffect(() => {
    if (!notice) return
    const timer = setTimeout(() => setNotice(''), 3500)
    return () => clearTimeout(timer)
  }, [notice])

  async function copy() {
    try {
      await navigator.clipboard.writeText(command)
      setNotice('Copied')
    } catch {
      if (code.current) window.getSelection()?.selectAllChildren(code.current)
      setNotice('Select and copy the command manually.')
    }
  }

  return (
    <div>
      <div className="flex items-center gap-2 rounded-lg border bg-muted py-2 pr-2 pl-3 text-[0.8125rem] leading-5">
        <code ref={code} className="min-w-0 flex-1 select-all">
          {prefix}
          <span className="whitespace-nowrap">{name}</span>
        </code>
        <button
          type="button"
          onClick={copy}
          aria-label="Copy install command"
          className="grid size-9 shrink-0 place-items-center rounded-md border bg-background hover:bg-accent"
        >
          {notice === 'Copied' ? <Check size={16} /> : <Copy size={16} />}
        </button>
      </div>
      <span className="block text-sm text-muted-foreground" role="status">
        {notice}
      </span>
    </div>
  )
}
