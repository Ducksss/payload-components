// The monogram is the installed card's fallback for a missing or unpopulated Media cover.
export function LinkPreviewDemo({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={['not-prose my-6 w-full', 'mx-auto max-w-3xl', className]
        .filter(Boolean)
        .join(' ')}
    >
      <div className="group flex flex-col overflow-hidden rounded-panel border border-border bg-card text-card-foreground no-underline transition-colors hover:border-brand focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 sm:flex-row">
        <span className="relative flex h-32 shrink-0 items-center justify-center overflow-hidden bg-brand-100 text-brand-600 sm:h-auto sm:w-1/4 [&_img]:object-cover">
          <span aria-hidden="true" className="absolute inset-0 grid size-full place-items-center">
            <span className="absolute inset-x-0 inset-y-1/5 border-y border-brand/20" />
            <span className="absolute inset-x-1/5 inset-y-0 border-x border-brand/20" />
            <span className="font-serif text-6xl uppercase">M</span>
          </span>
        </span>
        <span className="flex min-w-0 flex-1 flex-col gap-2 break-words p-5 sm:p-6">
          <span className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
            <bdi dir="ltr" className="min-w-0 break-all">
              developer.mozilla.org
            </bdi>
            <span aria-hidden="true" className="text-lg leading-none text-brand">
              &#8599;
            </span>
          </span>
          <span className="text-xl font-medium leading-snug tracking-title text-foreground group-hover:text-brand">
            CSS grid layout
          </span>
          <span className="line-clamp-3 text-sm leading-6 text-muted-foreground">
            A guide to two-dimensional layouts, from defining tracks to placing items across rows
            and columns.
          </span>
          <span className="mt-1 text-xs font-medium text-foreground">MDN Web Docs</span>
        </span>
      </div>
    </div>
  )
}
