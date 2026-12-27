import React from 'react'

import type { ChartsBlock as ChartsBlockData } from '@/payload-types'

import { cn } from '@/utilities/ui'

type Props = Omit<ChartsBlockData, 'id'> & {
  id?: string | number | null
  className?: string
  disableInnerContainer?: boolean
}

export const ChartsBlock: React.FC<Props> = ({
  chartType,
  className,
  disableInnerContainer,
  id,
  points,
  title,
  unit,
}) => {
  const series = (Array.isArray(points) ? points : []).filter(
    (point) =>
      typeof point?.label === 'string' && point.label.trim() && Number.isFinite(point.value),
  )
  if (!series.length) return null

  // Scale before subtracting so even very large signed values have a finite range.
  const scale = Math.max(...series.map(({ value }) => Math.abs(value))) || 1
  const values = series.map(({ value }) => value / scale)
  const high = Math.max(0, ...values)
  const range = high - Math.min(0, ...values)
  const y = (value: number) => (range ? ((high - value) / range) * 100 : 100)
  const zero = y(0)
  const step = 100 / series.length
  const x = (index: number) => `${(index + 0.5) * step}%`

  return (
    <figure
      className={cn(
        'not-prose my-8 min-w-0 rounded-panel border border-border bg-card p-5 text-foreground',
        !disableInnerContainer && 'mx-auto max-w-3xl',
        className,
      )}
      id={id != null ? `block-${id}` : undefined}
    >
      <figcaption className="mb-6 flex flex-wrap items-baseline justify-between gap-2">
        <span className="min-w-0 break-words font-medium">{title || 'Chart'}</span>
        {unit ? (
          <span className="min-w-0 break-words text-sm text-muted-foreground">{unit}</span>
        ) : null}
      </figcaption>
      <div
        aria-label={title || 'Chart'}
        className="overflow-x-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        role="region"
        tabIndex={0}
      >
        <div className="py-2" style={{ minWidth: `${series.length * 2.5}rem` }}>
          <svg
            aria-hidden="true"
            className="block h-40 w-full overflow-visible fill-card text-brand rtl:-scale-x-100"
          >
            {[0, 25, 50, 75, 100].map((tick) => (
              <line
                className="stroke-border"
                key={tick}
                strokeDasharray="3 4"
                x2="100%"
                y1={`${tick}%`}
                y2={`${tick}%`}
              />
            ))}
            <line className="stroke-muted-foreground" x2="100%" y1={`${zero}%`} y2={`${zero}%`} />
            {chartType === 'line' ? (
              <g stroke="currentColor" strokeWidth={3}>
                {values.slice(1).map((value, i) => (
                  <line
                    key={i}
                    x1={x(i)}
                    x2={x(i + 1)}
                    y1={`${y(values[i])}%`}
                    y2={`${y(value)}%`}
                  />
                ))}
                {values.map((value, i) => (
                  <circle cx={x(i)} cy={`${y(value)}%`} key={i} r={4} />
                ))}
              </g>
            ) : (
              values.map((value, i) => (
                <rect
                  fill="currentColor"
                  height={`${Math.abs(zero - y(value))}%`}
                  key={i}
                  rx={4}
                  width={`${step * 0.55}%`}
                  x={`${(i + 0.225) * step}%`}
                  y={`${Math.min(zero, y(value))}%`}
                />
              ))
            )}
          </svg>
          <table className="mt-4 w-full table-fixed text-center text-xs sm:text-sm">
            <caption className="sr-only">
              {title || 'Chart'}
              {unit ? ` (${unit})` : ''}
            </caption>
            <thead>
              <tr>
                {series.map(({ label }, index) => (
                  <th
                    className="break-words px-0.5 align-bottom font-normal text-muted-foreground sm:px-1"
                    key={index}
                    scope="col"
                  >
                    {label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr>
                {series.map(({ value }, index) => (
                  <td
                    className="break-all px-0.5 pt-1 align-top font-mono font-medium tabular-nums sm:px-1"
                    key={index}
                  >
                    {value}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </figure>
  )
}
