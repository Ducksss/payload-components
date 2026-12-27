import { Copy } from 'lucide-react'

import { cn } from '@/utilities/ui'

const code = `const response = await fetch('/api/posts?limit=3')
const { docs } = await response.json()

for (const post of docs) {
  console.log(post.title)
}`

export function CodeTabsDemo() {
  return (
    <div aria-hidden="true" className="bg-background px-6 py-8" inert>
      <figure className="not-prose my-8 min-w-0 overflow-hidden rounded-panel border border-border bg-card text-foreground mx-auto max-w-3xl">
        <figcaption className="flex flex-wrap items-center justify-between gap-3 px-5 pt-4">
          <span className="min-w-0 break-words font-medium">Fetch the latest posts</span>
          <div className="flex shrink-0 items-center gap-2">
            <span className="text-xs text-muted-foreground" />
            <span className="inline-flex size-9 items-center justify-center rounded-md border border-border bg-background hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
              <Copy aria-hidden="true" className="size-4" />
            </span>
          </div>
        </figcaption>
        <div className="flex gap-5 overflow-x-auto px-5 pt-1 text-sm">
          {['JavaScript', 'Python', 'Shell'].map((language, index) => (
            <span
              className={cn(
                'shrink-0 border-b-2 py-3 font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring',
                index === 0
                  ? 'border-brand text-foreground'
                  : 'border-transparent text-muted-foreground hover:text-foreground',
              )}
              key={language}
            >
              {language}
            </span>
          ))}
        </div>
        <div className="overflow-x-auto bg-foreground p-5 text-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring">
          <pre
            className="m-0 whitespace-pre-wrap break-words font-mono text-sm leading-6 sm:whitespace-pre"
            dir="ltr"
          >
            <code>{code}</code>
          </pre>
        </div>
      </figure>
    </div>
  )
}
