import { cn } from '@/utilities/ui'

const entries = [
  { level: 'H2', text: 'How a draft becomes a post' },
  { level: 'H2', text: 'Design the review process' },
  { level: 'H3', text: 'Choose a reviewer' },
  { level: 'H3', text: 'Share a preview' },
  { level: 'H4', text: 'Check the mobile layout' },
  { level: 'H2', text: 'Schedule publication' },
]

export function TableOfContentsDemo() {
  return (
    <div aria-hidden="true" className="mx-auto max-w-3xl px-4 sm:px-6">
      <div className="not-prose my-8 break-words border-s-2 border-brand bg-muted/40 px-5 py-4 text-foreground sm:px-6">
        <p className="text-lg font-semibold">In this article</p>
        <ol className="mt-3 list-decimal space-y-1 ps-6 marker:font-mono marker:text-sm marker:text-brand">
          {entries.map((entry) => (
            <li
              key={entry.text}
              className={cn(
                'ps-1',
                entry.level === 'H2' ? 'font-medium' : 'text-sm text-muted-foreground',
                entry.level === 'H3' && 'ms-4',
                entry.level === 'H4' && 'ms-8',
              )}
            >
              <span className="inline-block rounded-sm py-1 leading-6 underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
                {entry.text}
              </span>
            </li>
          ))}
        </ol>
      </div>
    </div>
  )
}
