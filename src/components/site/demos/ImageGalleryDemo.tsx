import { ChevronLeft, ChevronRight, Expand, X } from 'lucide-react'
import Image from 'next/image'

const slides = [
  {
    src: '/templates/agency-studio/posters/page-home.jpg',
    caption: 'A studio leads with its work.',
  },
  {
    src: '/templates/commerce-brand/posters/page-collection.jpg',
    caption: 'A shop opens with the collection.',
  },
  {
    src: '/templates/restaurant-bistro/posters/page-home.jpg',
    caption: 'A restaurant sets the scene.',
  },
]

// The preview mirrors the resting gallery: local posters, inert controls and a closed lightbox.
export function ImageGalleryDemo() {
  return (
    <div aria-hidden="true" className="bg-background px-6 py-8">
      <div className="not-prose my-8 min-w-0 text-foreground mx-auto w-full max-w-4xl">
        <p className="mb-4 text-lg font-medium break-words">Three takes on a homepage</p>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {slides.map(({ caption, src }) => (
            <figure className="min-w-0" key={src}>
              <div className="group relative block aspect-[8/5] w-full cursor-zoom-in overflow-hidden rounded-lg border border-border bg-muted focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring">
                <Image alt="" className="object-cover" fill src={src} unoptimized />
                <span className="absolute end-2 bottom-2 flex size-8 items-center justify-center rounded-full bg-background/90 text-foreground shadow-sm group-hover:bg-background">
                  <Expand aria-hidden="true" className="size-4" />
                </span>
              </div>
              <figcaption className="mt-2 text-sm leading-6 break-words text-muted-foreground">
                {caption}
              </figcaption>
            </figure>
          ))}
        </div>
        <div
          hidden
          className="m-auto max-h-[90dvh] w-full max-w-5xl overflow-y-auto rounded-lg bg-background p-4 text-foreground shadow-xl backdrop:bg-foreground/70"
        >
          <div className="mb-3 flex items-center gap-2">
            <span className="flex size-11 items-center justify-center rounded-full border border-border hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring">
              <X aria-hidden="true" className="size-5" />
            </span>
            <div className="ms-auto flex gap-2" dir="ltr">
              {[ChevronLeft, ChevronRight].map((Icon, index) => (
                <span
                  key={index}
                  className="flex size-11 items-center justify-center rounded-full border border-border hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring"
                >
                  <Icon aria-hidden="true" className="size-5" />
                </span>
              ))}
            </div>
          </div>
          <figure>
            <div className="relative h-[60dvh]">
              <Image alt="" className="object-contain" fill src={slides[0].src} unoptimized />
            </div>
            <figcaption className="mt-3 flex items-baseline gap-4 text-sm">
              <span className="shrink-0 font-mono text-muted-foreground">1 / 3</span>
              <span className="min-w-0 break-words">{slides[0].caption}</span>
            </figcaption>
          </figure>
        </div>
      </div>
    </div>
  )
}
