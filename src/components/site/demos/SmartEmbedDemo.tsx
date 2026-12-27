import { Maximize, Play, Volume2 } from 'lucide-react'

// A static title card stands in for the provider frame. No third-party player is loaded.
export function SmartEmbedDemo({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={[
        'not-prose my-6 w-full overflow-hidden rounded-panel border border-border bg-card text-card-foreground',
        'mx-auto max-w-3xl',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <div className="relative block w-full border-0 bg-muted aspect-video min-h-52">
        <svg
          className="absolute inset-0 size-full bg-brand-100"
          viewBox="0 0 800 450"
          preserveAspectRatio="xMidYMid slice"
        >
          <circle cx="575" cy="136" r="74" className="fill-background" />
          <path
            d="M0 155Q76 136 150 175T330 181T480 187T700 176L800 144V450H0Z"
            className="fill-brand-200"
          />
          <path
            d="M0 213Q148 140 320 237T630 197Q710 163 800 209V450H0Z"
            className="fill-brand/40"
          />
          <path d="M0 305Q136 354 406 278T800 255V450H0Z" className="fill-brand" />
          <path d="M0 230Q110 218 290 310T650 350L800 310V450H0Z" className="fill-brand-600" />
          <g className="fill-foreground/80">
            {[22, 52, 86, 119, 146, 181, 211, 672, 703, 748, 784].map((x, i) => (
              <path
                key={x}
                transform={`translate(${x} ${x < 300 ? 322 + x / 3 : 378 - (x - 670) / 2}) scale(${0.7 + ((i * 7) % 5) / 4})`}
                d="M0 -117L-17 -67H-10L-26 -38H-16L-34 -7H-4V12H4V-7H34L16 -38H26L10 -67H17Z"
              />
            ))}
          </g>
          <path d="M0 301Q140 351 282 385T800 296V450H0Z" className="fill-foreground" />
        </svg>
        <div className="absolute inset-0 grid place-items-center">
          <span className="grid size-14 place-items-center rounded-full bg-foreground/90 text-background shadow-md">
            <Play className="ms-1 size-6 fill-current" />
          </span>
        </div>
        <div className="absolute inset-x-0 bottom-0 flex items-center gap-3 bg-foreground px-5 py-3 text-background">
          <Play className="size-4 fill-current" />
          <Volume2 className="size-4" />
          <div className="h-1 flex-1 rounded-full bg-background/25">
            <div className="h-full w-1/5 rounded-full bg-brand-200" />
          </div>
          <span className="font-mono text-xs">1:58 / 9:56</span>
          <Maximize className="size-4" />
        </div>
      </div>
      <div className="flex flex-col gap-1 px-5 py-4">
        <div className="flex items-center justify-between gap-3 rounded-sm text-sm font-medium text-foreground no-underline hover:text-brand focus-visible:ring-2 focus-visible:ring-ring">
          <span className="min-w-0 break-words">Big Buck Bunny</span>
          <span className="flex max-w-[50%] items-center gap-1 text-xs text-muted-foreground">
            <span className="truncate">YouTube</span>
            <span>&#8599;</span>
          </span>
        </div>
        <span className="break-words text-sm leading-6 text-muted-foreground">
          An open movie from the Blender Foundation.
        </span>
      </div>
    </div>
  )
}
