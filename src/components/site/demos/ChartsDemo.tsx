const labels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const values = [1240, 1820, 1530, 2760, 3140, 2210, 2530]
const step = 100 / labels.length
const peak = Math.max(...values)

export function ChartsDemo() {
  return (
    <div aria-hidden="true" className="bg-background px-6 py-8" inert>
      <figure className="not-prose my-8 min-w-0 rounded-panel border border-border bg-card p-5 text-foreground mx-auto max-w-3xl">
        <figcaption className="mb-6 flex flex-wrap items-baseline justify-between gap-2">
          <span className="min-w-0 break-words font-medium">Weekly downloads</span>
          <span className="min-w-0 break-words text-sm text-muted-foreground">Downloads</span>
        </figcaption>
        <div className="overflow-x-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
          <div className="py-2" style={{ minWidth: `${labels.length * 2.5}rem` }}>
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
              <line className="stroke-muted-foreground" x2="100%" y1="100%" y2="100%" />
              {values.map((value, i) => (
                <rect
                  fill="currentColor"
                  height={`${(value / peak) * 100}%`}
                  key={labels[i]}
                  rx={4}
                  width={`${step * 0.55}%`}
                  x={`${(i + 0.225) * step}%`}
                  y={`${(1 - value / peak) * 100}%`}
                />
              ))}
            </svg>
            <table className="mt-4 w-full table-fixed text-center text-xs sm:text-sm">
              <caption className="sr-only">Weekly downloads (Downloads)</caption>
              <thead>
                <tr>
                  {labels.map((label) => (
                    <th
                      className="break-words px-0.5 align-bottom font-normal text-muted-foreground sm:px-1"
                      key={label}
                      scope="col"
                    >
                      {label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr>
                  {values.map((value, i) => (
                    <td
                      className="break-all px-0.5 pt-1 align-top font-mono font-medium tabular-nums sm:px-1"
                      key={labels[i]}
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
    </div>
  )
}
