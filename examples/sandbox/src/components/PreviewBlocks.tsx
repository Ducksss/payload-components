import type { ComponentProps } from 'react'
import { RenderBlocks } from '@/blocks/RenderBlocks'

// Autosaved drafts include unfinished fields before Payload validates the form.
// Omit just the incomplete rows. The editor's actual data stays untouched.
function previewRow(row: Record<string, unknown>) {
  const result = { ...row }
  if (row.blockType === 'heroKinetic' && typeof row.title !== 'string') result.title = ''
  for (const [name, value] of Object.entries(row)) {
    if (!Array.isArray(value)) continue
    result[name] = value
      .filter((item) => {
        if (!item || typeof item !== 'object') return false
        if (name === 'marqueeItems') return typeof item.label === 'string'
        if (name === 'links') return Boolean(item.link)
        if (name === 'metrics') {
          return typeof item.value === 'string' && !/\.[\d,]{21}/.test(item.value)
        }
        return true
      })
      .map(previewRow)
  }
  return result
}

export function PreviewBlocks({ blocks }: ComponentProps<typeof RenderBlocks>) {
  const rows = blocks?.filter((block) => block?.blockType).map(previewRow)
  return <RenderBlocks blocks={rows} />
}
