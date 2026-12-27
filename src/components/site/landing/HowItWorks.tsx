'use client'

import type { KeyboardEvent, ReactNode } from 'react'

import { useEffect, useRef, useState } from 'react'

import type { LandingBlock } from '@/lib/landing-blocks'

import { BlockPicture } from './BlockPicture'
import { addCommand, usePickedBlock } from './PickedBlock'

const stepMs = 6000

type Step = { detail: string; id: string; title: string }

/* The tour plays once on entering view unless the reader prefers reduced motion.
 * Tab can move focus in from outside the stage, and assistive software can send
 * a click without a preceding key or pointer event. Both stop the tour. */
export function HowItWorks({
  previews,
  steps,
}: {
  /* Each example's live demo twin, rendered on the server, keyed by slug. */
  previews: Record<string, ReactNode>
  steps: readonly [Step, Step, Step]
}) {
  const { block, blocks, pick } = usePickedBlock()
  const [step, setStep] = useState(0)
  const [touring, setTouring] = useState(false)
  const stageRef = useRef<HTMLDivElement>(null)
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([])
  const tourOver = useRef(false)

  const endTour = () => {
    tourOver.current = true
    setTouring(false)
  }

  useEffect(() => {
    const stage = stageRef.current
    if (!stage || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        observer.disconnect()
        if (!tourOver.current) setTouring(true)
      },
      { threshold: 0.4 },
    )
    observer.observe(stage)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!touring) return

    const timer = window.setTimeout(() => {
      const next = (step + 1) % steps.length
      setStep(next)
      if (next === 0) setTouring(false)
    }, stepMs)
    return () => window.clearTimeout(timer)
  }, [step, steps.length, touring])

  const onTabKeyDown = (event: KeyboardEvent, index: number) => {
    const last = steps.length - 1
    const target = {
      ArrowLeft: index === 0 ? last : index - 1,
      ArrowRight: index === last ? 0 : index + 1,
      End: last,
      Home: 0,
    }[event.key]
    if (target === undefined) return

    event.preventDefault()
    setStep(target)
    tabRefs.current[target]?.focus()
  }

  const scene = (index: number, children: ReactNode) => (
    <div
      aria-labelledby={`how-tab-${steps[index].id}`}
      className="lp-scene"
      data-active={step === index}
      id={`how-panel-${steps[index].id}`}
      role="tabpanel"
    >
      {children}
    </div>
  )

  return (
    <div
      onClickCapture={endTour}
      onFocusCapture={endTour}
      onKeyDownCapture={endTour}
      onPointerDownCapture={endTour}
    >
      <div aria-label="How it works" className="lp-tabs" role="tablist">
        {steps.map(({ detail, id, title }, index) => (
          <button
            aria-controls={`how-panel-${id}`}
            aria-selected={step === index}
            className="lp-tab"
            id={`how-tab-${id}`}
            key={id}
            onClick={() => setStep(index)}
            onKeyDown={(event) => onTabKeyDown(event, index)}
            ref={(element) => {
              tabRefs.current[index] = element
            }}
            role="tab"
            tabIndex={step === index ? 0 : -1}
            type="button"
          >
            <span className="lp-tab-title">{title}</span>
            <span className="lp-tab-detail">{detail}</span>
          </button>
        ))}
      </div>

      <div className="lp-stage" ref={stageRef}>
        {scene(
          0,
          <div className="lp-window">
            <div aria-label="Block to try" className="lp-picker" role="group">
              {blocks.map(({ slug, title }) => (
                <button
                  aria-pressed={slug === block.slug}
                  className="lp-picker-item"
                  key={slug}
                  onClick={() => pick(slug)}
                  type="button"
                >
                  {title}
                </button>
              ))}
            </div>
            <div aria-label={`Preview of the ${block.title} block`} role="img">
              {blocks.map(({ slug }) => (
                <div className="lp-preview preview-scope" hidden={slug !== block.slug} key={slug}>
                  {previews[slug]}
                </div>
              ))}
            </div>
          </div>,
        )}
        {scene(1, <InstallScene block={block} />)}
        {scene(2, <AdminScene block={block} />)}
      </div>
    </div>
  )
}

/* The add and doctor lines are the CLI's own wording;
 * tests/int/landing.int.spec.ts checks them against its source. */
function InstallScene({ block: { files, name, slug, type } }: { block: LandingBlock }) {
  const changes = [
    ...files.map((file) => ({ file, kind: 'added' })),
    ...[
      'src/blocks/RenderBlocks.tsx',
      'src/collections/Pages/index.ts',
      'src/payload-types.ts',
    ].map((file) => ({ file, kind: 'modified' })),
  ]

  return (
    <div className="lp-split">
      <div className="lp-window">
        <p className="lp-window-bar">Terminal</p>
        <div className="lp-terminal">
          <p className="lp-terminal-command">$ {addCommand(slug)}</p>
          <p className="lp-terminal-result">
            payload-components: installed &quot;{slug}&quot; successfully.
          </p>
          <p>payload-components: next — use &quot;{slug}&quot; in your Payload admin</p>
          <p className="lp-terminal-step">
            1. Start your project and open /admin, then edit (or create) a Page.
          </p>
          <p className="lp-terminal-step">
            2. Add the &quot;{name}&quot; block to its layout, fill the fields, and publish.
          </p>
          <p className="lp-terminal-command">$ npx payload-components doctor</p>
          {[
            'scripts: generate:importmap',
            'scripts: generate:types',
            `${slug}: files`,
            `${slug}: Payload fragments`,
          ].map((check) => (
            <p key={check}>
              <span className="lp-terminal-ok">[ok]</span> {check}
            </p>
          ))}
        </div>
      </div>

      <div className="lp-window">
        <p className="lp-window-bar">
          Changes <span className="lp-count">{changes.length}</span>
        </p>
        <ul className="lp-changes">
          {changes.map(({ file, kind }) => (
            <li className="lp-change" key={file}>
              <abbr className="lp-change-kind no-underline" data-kind={kind} title={kind}>
                {kind === 'added' ? 'A' : 'M'}
              </abbr>
              {file}
            </li>
          ))}
        </ul>
        <div className="lp-patch">
          <p className="lp-patch-file">src/blocks/RenderBlocks.tsx</p>
          <p className="lp-patch-line">
            + import {'{'} {name}Block {'}'} from &apos;@/blocks/{name}/Component&apos;
          </p>
          <p className="lp-patch-line">
            + {type}: {name}Block,
          </p>
        </div>
      </div>
    </div>
  )
}

/* Payload's page editor: the block's form, and the drawer it was chosen from. */
function AdminScene({ block }: { block: LandingBlock }) {
  return (
    <div className="lp-window lp-admin">
      <div className="lp-admin-form">
        <p>
          Pages / <span className="lp-admin-crumb-current">Home</span>
        </p>
        <div className="lp-admin-block">
          <p className="lp-admin-block-head">
            01 <span className="lp-admin-block-title">{block.title}</span>
          </p>
          <div className="lp-admin-fields">
            {block.fields.map(({ label, required, rows, value }, index) => (
              <div key={label}>
                <p>
                  {label}
                  {required ? <span className="lp-admin-required"> *</span> : null}
                </p>
                {rows ? (
                  rows.map((row) => (
                    <p className="lp-admin-value" data-row="true" key={row}>
                      {row}
                    </p>
                  ))
                ) : (
                  <p className="lp-admin-value" data-focused={index === 0}>
                    {value}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="lp-drawer">
        <p className="lp-drawer-title">Add Layout</p>
        <p className="lp-drawer-search">Search for a block</p>
        {block.drawer.map(({ blocks, label }) => (
          <div key={label}>
            <p className="lp-drawer-group">{label}</p>
            <ul className="lp-drawer-blocks">
              {blocks.map(({ slug, title }) => (
                <li className="lp-drawer-block" data-picked={slug === block.slug} key={slug}>
                  <BlockPicture slug={slug} />
                  <span className="lp-drawer-name">{title}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  )
}
