import { Download, FileText } from 'lucide-react'

// Mirror the whole-file link without making the sample download actionable.
export function FileDownloadDemo() {
  return (
    <div aria-hidden="true" className="bg-background px-6 py-8">
      <div className="not-prose my-8 min-w-0 text-foreground mx-auto w-full max-w-2xl">
        <div className="group flex items-center gap-4 rounded-lg border border-border bg-card p-4 text-card-foreground no-underline hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring sm:p-5">
          <FileText aria-hidden="true" className="size-6 shrink-0 text-muted-foreground" />
          <span className="min-w-0 flex-1">
            <span className="sr-only">Download </span>
            <span className="mb-1 block break-words font-medium">Editorial checklist</span>
            <span className="flex flex-wrap items-baseline gap-x-3 gap-y-1 text-sm">
              <bdi className="break-all">editorial-checklist.pdf</bdi>
              <span className="font-mono text-xs whitespace-nowrap text-muted-foreground">
                384 KiB
              </span>
            </span>
          </span>
          <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground group-hover:opacity-90">
            <Download aria-hidden="true" className="size-5" />
          </span>
        </div>
      </div>
    </div>
  )
}
