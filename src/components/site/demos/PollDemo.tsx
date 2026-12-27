// The completed ballot, with inert stand-ins for the radio group and refresh button.
const options = [
  { label: 'Migrating a production database', count: 80 },
  { label: 'Designing an editorial workflow', count: 136 },
  { label: 'Building a custom field', count: 40 },
]

export function PollDemo({ className }: { className?: string }) {
  const total = options.reduce((sum, { count }) => sum + count, 0)
  return (
    <div aria-hidden="true" className={className}>
      <div className="not-prose mx-auto max-w-2xl rounded-frame border border-border bg-card p-5 text-card-foreground sm:p-8">
        <div className="mb-3 flex items-center justify-between gap-3 text-xs font-medium text-muted-foreground">
          <span className="font-mono uppercase">Reader poll</span>
          <span className="tabular-nums">{total} votes</span>
        </div>
        <div className="min-w-0">
          <div className="mb-5 w-full break-words text-xl font-semibold leading-snug sm:text-2xl">
            Which guide should we publish next?
          </div>
          <div className="grid gap-3">
            {options.map(({ label, count }, index) => {
              const chosen = index === 1
              const percent = Math.round((count * 100) / total)
              return (
                <div
                  key={label}
                  className={[
                    'relative flex min-h-12 items-center gap-3 overflow-hidden rounded-md border px-4 py-3 text-sm has-enabled:cursor-pointer has-focus-visible:ring-2 has-focus-visible:ring-ring',
                    chosen ? 'border-primary' : 'border-border',
                  ].join(' ')}
                >
                  <span
                    className={[
                      'absolute inset-y-0 start-0',
                      chosen ? 'bg-success/25' : 'bg-primary/10',
                    ].join(' ')}
                    style={{ width: percent + '%' }}
                  />
                  <span className="relative size-4 shrink-0 accent-primary rounded-full border border-muted-foreground bg-background p-0.5">
                    {chosen ? <span className="block size-full rounded-full bg-primary" /> : null}
                  </span>
                  <span className="relative min-w-0 flex-1 break-words font-medium">
                    {label}
                    {chosen ? (
                      <span className="ms-2 text-xs text-muted-foreground">Your vote</span>
                    ) : null}
                  </span>
                  <span className="relative shrink-0 font-mono tabular-nums">
                    <span className="sr-only">{count} votes, </span>
                    {percent}%
                  </span>
                </div>
              )
            })}
          </div>
        </div>
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <span className="text-sm text-muted-foreground">Vote recorded</span>
          <span className="inline-flex items-center min-h-11 rounded-md bg-primary px-5 text-sm font-medium text-primary-foreground hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-50">
            Refresh results
          </span>
        </div>
      </div>
    </div>
  )
}
