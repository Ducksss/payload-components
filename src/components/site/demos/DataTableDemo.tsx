import { ArrowUp, ArrowUpDown } from 'lucide-react'

import { cn } from '@/utilities/ui'

const columns = [
  { label: 'Format', format: 'text' },
  { label: 'Size (KB)', format: 'number' },
  { label: 'Encode (ms)', format: 'number' },
  { label: 'Quality', format: 'text' },
]
const rows = [
  ['AVIF', '86', '420', 'Lossy'],
  ['WebP', '124', '96', 'Lossy'],
  ['JPEG', '218', '32', 'Lossy'],
  ['PNG', '914', '158', 'Lossless'],
]

export function DataTableDemo() {
  return (
    <div aria-hidden="true" className="bg-background px-6 py-8" inert>
      <div className="not-prose my-8 min-w-0 overflow-x-auto rounded-panel border border-border bg-card text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring mx-auto max-w-3xl">
        <table className="w-full border-collapse text-start text-xs sm:text-sm">
          <caption className="break-words px-5 py-4 text-start text-base font-medium">
            Image formats at 1600 px
          </caption>
          <thead className="border-y border-border bg-muted/50">
            <tr>
              {columns.map(({ label, format }, index) => {
                const Icon = index === 1 ? ArrowUp : ArrowUpDown
                return (
                  <th key={label} scope="col">
                    <span
                      className={cn(
                        'flex w-full min-w-20 items-center gap-1 px-2 py-3 font-medium sm:min-w-28 sm:gap-2 sm:px-5 hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring',
                        format === 'number' ? 'justify-end text-end' : 'text-start',
                      )}
                    >
                      <span className="min-w-0 break-words">{label}</span>
                      <Icon
                        aria-hidden="true"
                        className={cn(
                          'size-4 shrink-0',
                          index === 1 ? 'text-brand' : 'text-muted-foreground',
                        )}
                      />
                    </span>
                  </th>
                )
              })}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {rows.map((row) => (
              <tr className="hover:bg-muted/30" key={row[0]}>
                {row.map((value, index) => (
                  <td
                    className={cn(
                      'max-w-xs break-words px-2 py-3 align-top sm:px-5',
                      columns[index].format === 'number'
                        ? 'text-end font-mono tabular-nums'
                        : 'text-start',
                      index === 0 && 'font-medium',
                    )}
                    key={columns[index].label}
                  >
                    {value}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
