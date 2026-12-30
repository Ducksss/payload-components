'use client'

import { useId, useRef, useState } from 'react'
import { ChartNoAxesGantt, CornerDownRight } from 'lucide-react'

import { usePreviewCheckbox } from '../shared/usePreviewControls'

type Span = {
  name: string
  parent?: string
  start: number
  duration: number
  service: 'edge' | 'cache' | 'cart' | 'pool' | 'sql' | 'billing'
  note: string
}

/* The database queue is the only changed variable. Everything downstream
 * moves earlier by the time saved. The independent rules call stays put. */
function sample(after: boolean): Span[] {
  const wait = after ? 8 : 548
  const query = 56 + wait
  const end = query + 238
  return [
    {
      name: 'POST /checkout',
      start: 0,
      duration: end,
      service: 'edge',
      note: 'The root span measures the whole request. Child operations can overlap.',
    },
    {
      name: 'GET session',
      parent: 'POST /checkout',
      start: 12,
      duration: 24,
      service: 'cache',
      note: 'The session cache answered before checkout requested the cart and promotion rules.',
    },
    {
      name: 'cart.load',
      parent: 'POST /checkout',
      start: 46,
      duration: wait + 90,
      service: 'cart',
      note: 'The cart span includes connection acquisition, the database query and 32 ms of other work.',
    },
    {
      name: 'pool.acquire',
      parent: 'cart.load',
      start: 56,
      duration: wait,
      service: 'pool',
      note: after
        ? 'The pool returned a connection in 8 ms. The same query can start 540 ms earlier.'
        : 'All four connections were busy. Checkout spent 548 ms waiting before it could run the query.',
    },
    {
      name: 'SELECT cart',
      parent: 'cart.load',
      start: query,
      duration: 58,
      service: 'sql',
      note: 'The same query takes 58 ms in both runs. It starts as soon as a connection is free.',
    },
    {
      name: 'GET /rules',
      parent: 'POST /checkout',
      start: 48,
      duration: 86,
      service: 'cache',
      note: 'Promotion rules load in parallel with the cart. This call finishes first in both runs.',
    },
    {
      name: 'POST /charge',
      parent: 'POST /checkout',
      start: query + 86,
      duration: 124,
      service: 'billing',
      note: 'The charge starts after checkout has both the cart and the promotion rules.',
    },
    {
      name: 'enqueue',
      parent: 'POST /checkout',
      start: end - 27,
      duration: 19,
      service: 'edge',
      note: 'The order is queued for fulfilment. Checkout returns 8 ms after this span ends.',
    },
  ]
}
const scale = 900
const axis = [0, 300, 600, scale]
const pct = (ms: number) => String((ms / scale) * 100) + '%'

export function Waterfall({ expanded }: { expanded: boolean }) {
  const [after, setAfter] = useState(false)
  const [selected, setSelected] = useState('pool.acquire')
  const [leavesOnly, setLeavesOnly, syncLeaves] = usePreviewCheckbox()
  const helpId = useId()
  const rows = useRef<HTMLDivElement>(null)
  const spans = sample(after)
  const parents = new Set(spans.map((span) => span.parent))
  const leaves = spans.filter((span) => !parents.has(span.name))
  const shown = leavesOnly ? leaves : spans
  const current = shown.find((span) => span.name === selected) ?? shown[0]
  const total = spans[0].duration

  function showLeaves(checked: boolean) {
    if (checked && parents.has(selected)) {
      const longest = leaves.reduce((a, b) => (a.duration > b.duration ? a : b))
      setSelected(longest.name)
    }
    setLeavesOnly(checked)
  }

  return (
    <section aria-label="Checkout waterfall" className="os-sample">
      <div className="os-topline">
        <span className="os-demo-label">
          <ChartNoAxesGantt size={18} aria-hidden="true" />
          Sample trace
        </span>
        <div className="os-switch" role="group" aria-label="Compare runs">
          <button type="button" aria-pressed={!after} onClick={() => setAfter(false)}>
            Before
          </button>
          <button type="button" aria-pressed={after} onClick={() => setAfter(true)}>
            After
          </button>
        </div>
      </div>
      <div className="os-path">
        <span>
          <b>POST</b> /checkout
        </span>
        <span className="os-http">200 OK</span>
        <span className="os-total">{total} ms</span>
      </div>
      {expanded && (
        <div className="os-filter">
          <span>
            {shown.length} of {spans.length} spans
          </span>
          <label>
            <input
              ref={syncLeaves}
              type="checkbox"
              checked={leavesOnly}
              onChange={(event) => showLeaves(event.currentTarget.checked)}
            />
            Leaf spans only
          </label>
        </div>
      )}
      <div className="os-scale" aria-hidden="true">
        <span>Operation</span>
        <span className="os-axis">
          {axis.map((ms) => (
            <span key={ms} style={{ left: pct(ms) }}>
              {ms}
            </span>
          ))}
        </span>
        <span>Time</span>
      </div>
      <span className="sr-only" id={helpId}>
        Use the up and down arrows to inspect spans. Home and End select the first and last rows.
      </span>
      <div
        ref={rows}
        role="group"
        aria-label="Trace spans"
        aria-describedby={helpId}
        className="os-rows"
      >
        {shown.map(({ name, service, start, duration, parent }, i) => {
          const active = current.name === name
          return (
            <button
              key={name}
              type="button"
              aria-label={name + ', ' + duration + ' ms'}
              aria-pressed={active}
              data-service={service}
              tabIndex={active ? 0 : -1}
              onClick={() => setSelected(name)}
              onKeyDown={(event) => {
                const key = event.key
                if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(key)) return
                event.preventDefault()
                const target =
                  key === 'Home'
                    ? 0
                    : key === 'End'
                      ? shown.length - 1
                      : (i + (key === 'ArrowDown' ? 1 : -1) + shown.length) % shown.length
                setSelected(shown[target].name)
                rows.current?.querySelectorAll('button')[target]?.focus()
              }}
            >
              <span className="os-operation">
                {!leavesOnly && parent === 'cart.load' && (
                  <CornerDownRight aria-hidden="true" size={12} />
                )}
                <span>{name}</span>
              </span>
              <span className="os-track" aria-hidden="true">
                <span className="os-bar" style={{ left: pct(start), width: pct(duration) }} />
              </span>
              <span className="os-ms">{duration} ms</span>
            </button>
          )
        })}
      </div>
      <div className="os-info" aria-live="polite" aria-atomic="true" data-service={current.service}>
        <div>
          <strong>{current.name}</strong>
          <span>
            {current.duration} ms · {Math.round((current.duration / total) * 100)}% of trace
          </span>
        </div>
        <p>{current.note}</p>
        {expanded && (
          <dl>
            <div>
              <dt>Parent</dt>
              <dd>{current.parent ?? 'Root span'}</dd>
            </div>
            <div>
              <dt>Starts at</dt>
              <dd>{current.start} ms</dd>
            </div>
            <div>
              <dt>Ends at</dt>
              <dd>{current.start + current.duration} ms</dd>
            </div>
          </dl>
        )}
      </div>
    </section>
  )
}
