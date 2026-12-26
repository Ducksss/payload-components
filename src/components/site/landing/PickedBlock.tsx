'use client'

import type { ReactNode } from 'react'

import { createContext, useContext, useMemo, useState } from 'react'
import { useTranslations } from 'next-intl'

import type { LandingBlock } from '@/lib/landing-blocks'

/* The block a visitor picks in the stage carries through the page: both
 * commands, the install output, the admin form and the diff all follow it. */

type PickedBlock = {
  block: LandingBlock
  blocks: LandingBlock[]
  pick: (slug: string) => void
}

const PickedBlockContext = createContext<PickedBlock | null>(null)

export function PickedBlockProvider({
  blocks,
  children,
}: {
  blocks: LandingBlock[]
  children: ReactNode
}) {
  const [slug, setSlug] = useState(blocks[0].slug)
  const value = useMemo(
    () => ({
      block: blocks.find((candidate) => candidate.slug === slug) ?? blocks[0],
      blocks,
      pick: setSlug,
    }),
    [blocks, slug],
  )

  return <PickedBlockContext value={value}>{children}</PickedBlockContext>
}

export function usePickedBlock() {
  const value = useContext(PickedBlockContext)
  if (!value) throw new Error('usePickedBlock needs a PickedBlockProvider above it.')
  return value
}

export const addCommand = (slug: string) => `npx payload-components add ${slug}`

/* CommandCopyController (root layout) owns the click: it writes the command to
 * the clipboard, swaps the label and records the copy. */
export function AddCommand() {
  const t = useTranslations('Common')
  const { block } = usePickedBlock()

  return (
    <div className="lp-command">
      <code className="lp-command-text">
        npx payload-components add <span className="lp-command-slug">{block.slug}</span>
      </code>
      <button
        className="lp-copy"
        data-copy-command={addCommand(block.slug)}
        data-copy-default-label={t('copy')}
        data-track-install="true"
        type="button"
      >
        {/* Named "Copy install command": the label swaps to "Copied" on click. */}
        <span data-copy-label>{t('copy')}</span>
        <span className="sr-only"> install command</span>
      </button>
    </div>
  )
}

type CodeLine = { text: string; tone?: 'added' | 'good' | 'kept' }

export function CodeLines({ file, lines }: { file: string; lines: CodeLine[] }) {
  return (
    <div>
      <p className="lp-code-file">{file}</p>
      <pre className="lp-code-lines">
        {lines.map(({ text, tone }, index) => (
          <span className="lp-code-line" data-tone={tone} key={index}>
            {text}
          </span>
        ))}
      </pre>
    </div>
  )
}

/* The two host files an install edits, as the diff a reviewer reads. */
export function PickedDiff() {
  const { name, type } = usePickedBlock().block

  return (
    <div className="lp-code">
      <CodeLines
        file="src/collections/Pages/index.ts"
        lines={[
          { text: "  import { Content } from '../../blocks/Content/config'" },
          { text: `+ import { ${name} } from '../../blocks/${name}/config'`, tone: 'added' },
          { text: '  …' },
          { text: '  blocks: [' },
          { text: '    Content,' },
          { text: `+   ${name},`, tone: 'added' },
          { text: '  ],' },
        ]}
      />
      <CodeLines
        file="src/blocks/RenderBlocks.tsx"
        lines={[
          { text: `+ import { ${name}Block } from '@/blocks/${name}/Component'`, tone: 'added' },
          { text: '  …' },
          { text: '  const blockComponents = {' },
          { text: `+   ${type}: ${name}Block,`, tone: 'added' },
          { text: '  }' },
        ]}
      />
    </div>
  )
}
