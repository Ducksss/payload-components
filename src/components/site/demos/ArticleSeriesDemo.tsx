import { cn } from '@/utilities/ui'

const parts = [
  { title: 'Model the story', direction: 'Previous' },
  { title: 'Preview a draft', direction: null },
  { title: 'Publish on a schedule', direction: 'Next' },
]

export function ArticleSeriesDemo() {
  return (
    <div aria-hidden="true" className="mx-auto max-w-3xl px-4 sm:px-6">
      <div className="not-prose my-8 break-words rounded-lg border border-border bg-card text-foreground">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-5 py-4">
          <p className="min-w-0 text-lg font-semibold">Building an editorial workflow</p>
          <span className="font-mono text-sm text-brand">Part 2 of 3</span>
        </div>
        <ol className="list-none py-2">
          {parts.map((part, index) => (
            <li
              key={part.title}
              className={cn(
                'flex items-baseline gap-4 border-s-2 px-5 py-3',
                part.direction ? 'border-transparent' : 'border-brand bg-brand/5 font-semibold',
              )}
            >
              <span className="shrink-0 font-mono text-sm tabular-nums text-muted-foreground">
                {String(index + 1).padStart(2, '0')}
              </span>
              {part.direction ? (
                <span className="flex min-w-0 flex-1 flex-wrap items-baseline justify-between gap-x-3 gap-y-1 rounded-sm underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
                  <span className="min-w-0">{part.title}</span>
                  <span className="text-sm font-medium text-muted-foreground">
                    {part.direction}
                  </span>
                </span>
              ) : (
                <span className="min-w-0">{part.title}</span>
              )}
            </li>
          ))}
        </ol>
      </div>
    </div>
  )
}
