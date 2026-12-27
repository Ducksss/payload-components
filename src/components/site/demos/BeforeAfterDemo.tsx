import { ChevronsLeftRight } from 'lucide-react'
import Image from 'next/image'

// A layout study of the local storefront poster, with the divider fixed at 50%.
export function BeforeAfterDemo() {
  return (
    <div aria-hidden="true" className="bg-background px-6 py-8">
      <figure className="not-prose my-8 min-w-0 text-foreground mx-auto w-full max-w-3xl">
        <div dir="ltr">
          <div className="mb-3 flex items-center gap-4 text-sm font-medium">
            <bdi className="min-w-0 break-words">Wireframe</bdi>
            <span className="h-px flex-1 bg-border" />
            <bdi className="min-w-0 break-words">Final design</bdi>
          </div>
          <div className="relative aspect-[8/5] overflow-hidden rounded-lg border border-border bg-muted focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2">
            <div
              className="absolute inset-0 bg-background"
              style={{ clipPath: 'inset(0 50% 0 0)' }}
            >
              <div className="h-[5%] bg-muted-foreground/40" />
              <div className="flex h-[9%] items-center gap-2 ps-[8%]">
                <span className="aspect-square h-1/2 rounded-full bg-muted-foreground/40" />
                <span className="h-1/3 w-1/12 rounded-sm bg-muted-foreground/40" />
                <span className="ms-auto h-1/4 w-2/3 rounded-sm bg-muted" />
              </div>
              <div className="relative h-[72%] border-y border-border bg-muted">
                <div className="absolute start-[16%] top-[29%] h-[4%] w-1/6 bg-muted-foreground/30" />
                <div className="absolute start-[16%] top-[37%] h-[8%] w-2/3 bg-muted-foreground/50" />
                <div className="absolute start-[16%] top-[49%] h-[8%] w-1/3 bg-muted-foreground/50" />
                <div className="absolute start-[16%] top-[63%] h-[3%] w-1/4 bg-muted-foreground/30" />
                <div className="absolute start-[16%] top-[73%] h-[8%] w-1/6 rounded-full border border-muted-foreground/60" />
              </div>
            </div>
            <Image
              alt=""
              className="object-contain"
              fill
              src="/templates/commerce-brand/posters/page-collection.jpg"
              style={{ clipPath: 'inset(0 0 0 50%)' }}
              unoptimized
            />
            <div
              className="absolute inset-y-0 flex w-0.5 -translate-x-1/2 items-center justify-center bg-background shadow-md"
              style={{ left: '50%' }}
            >
              <span className="flex size-10 shrink-0 items-center justify-center rounded-full border border-border bg-background text-foreground shadow-md">
                <ChevronsLeftRight className="size-5" />
              </span>
            </div>
            <div className="absolute inset-0 m-0 h-full w-full cursor-ew-resize opacity-0" />
          </div>
        </div>
        <figcaption className="mt-3 text-sm leading-6 break-words text-muted-foreground">
          The same storefront, from layout study to launch.
        </figcaption>
      </figure>
    </div>
  )
}
