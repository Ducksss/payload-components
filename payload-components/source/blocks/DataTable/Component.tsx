'use client'

import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react'
import React, { useState } from 'react'

import type { DataTableBlock as DataTableBlockData } from '@/payload-types'

import { cn } from '@/utilities/ui'

type Props = Omit<DataTableBlockData, 'id'> & {
  id?: string | number | null
  className?: string
  disableInnerContainer?: boolean
}

type Sort = { column: number; direction: 'ascending' | 'descending' }
type Row = NonNullable<DataTableBlockData['rows']>[number]

function cellText(row: Row, column: number) {
  const value = row?.cells?.[column]?.value
  return typeof value === 'string' ? value.trim() : ''
}

function sortedRows(rows: Row[], { column, direction }: Sort, numeric: boolean) {
  const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' })
  const multiplier = direction === 'ascending' ? 1 : -1
  return [...rows].sort((a, b) => {
    const left = cellText(a, column)
    const right = cellText(b, column)
    const missingLeft = !left || (numeric && !Number.isFinite(Number(left)))
    const missingRight = !right || (numeric && !Number.isFinite(Number(right)))
    if (missingLeft || missingRight) return Number(missingLeft) - Number(missingRight)
    return multiplier * (numeric ? Number(left) - Number(right) : collator.compare(left, right))
  })
}

export const DataTableBlock: React.FC<Props> = ({
  caption,
  className,
  columns,
  disableInnerContainer,
  id,
  rows,
}) => {
  const [sort, setSort] = useState<Sort | null>(null)
  if (!Array.isArray(columns) || !columns.length || !Array.isArray(rows) || !rows.length)
    return null
  const ordered =
    sort && columns[sort.column]
      ? sortedRows(rows, sort, columns[sort.column].format === 'number')
      : rows

  function toggle(column: number) {
    if (sort?.column !== column) setSort({ column, direction: 'ascending' })
    else if (sort.direction === 'ascending') setSort({ column, direction: 'descending' })
    else setSort(null)
  }

  return (
    <div
      aria-label={caption || 'Data table'}
      className={cn(
        'not-prose my-8 min-w-0 overflow-x-auto rounded-panel border border-border bg-card text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
        !disableInnerContainer && 'mx-auto max-w-3xl',
        className,
      )}
      id={id != null ? `block-${id}` : undefined}
      role="region"
      tabIndex={0}
    >
      <table className="w-full border-collapse text-start text-xs sm:text-sm">
        <caption className="break-words px-5 py-4 text-start text-base font-medium">
          {caption || 'Data table'}
        </caption>
        <thead className="border-y border-border bg-muted/50">
          <tr>
            {columns.map((column, index) => {
              const direction = sort?.column === index ? sort.direction : undefined
              const Icon = direction === 'ascending' ? ArrowUp : direction ? ArrowDown : ArrowUpDown
              return (
                <th aria-sort={direction} key={column?.id ?? index} scope="col">
                  <button
                    className={cn(
                      'flex w-full min-w-20 items-center gap-1 px-2 py-3 font-medium sm:min-w-28 sm:gap-2 sm:px-5 hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring',
                      column?.format === 'number' ? 'justify-end text-end' : 'text-start',
                    )}
                    onClick={() => toggle(index)}
                    type="button"
                  >
                    <span className="min-w-0 break-words">
                      {column?.label || `Column ${index + 1}`}
                    </span>
                    <Icon
                      aria-hidden="true"
                      className={cn(
                        'size-4 shrink-0',
                        direction ? 'text-brand' : 'text-muted-foreground',
                      )}
                    />
                  </button>
                </th>
              )
            })}
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {ordered.map((row, rowIndex) => (
            <tr className="hover:bg-muted/30" key={row?.id ?? rowIndex}>
              {columns.map((column, index) => (
                <td
                  className={cn(
                    'max-w-xs break-words px-2 py-3 align-top sm:px-5',
                    column?.format === 'number' ? 'text-end font-mono tabular-nums' : 'text-start',
                    index === 0 && 'font-medium',
                  )}
                  key={column?.id ?? index}
                >
                  {cellText(row, index)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
