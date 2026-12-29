'use client'

import { useLayoutEffect, useRef } from 'react'

/** Hand the empty slot to the inspector only after this frame hydrates.
 * A standalone preview has no parent and keeps its normal exit control. */
export function TemplatePreviewSlot({ path }: { path: string }) {
  const slot = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const frame = window.frameElement
    if (!frame?.hasAttribute('data-template-inspector')) {
      slot.current?.setAttribute('data-template-standalone', '')
      return
    }
    slot.current?.setAttribute('data-template-embedded', '')
    frame.dispatchEvent(new Event('template:ready'))
  }, [])
  return <div ref={slot} data-template-draft={path} />
}
