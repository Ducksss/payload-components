import { AudioLines, ChevronDown, Play, Volume2 } from 'lucide-react'

// Static native-style controls and the expanded transcript; no player or media request.
export function AudioPlayerDemo() {
  return (
    <div aria-hidden="true" className="bg-background px-6 py-8">
      <figure className="not-prose my-8 min-w-0 rounded-lg border border-border bg-card p-5 text-card-foreground sm:p-6 mx-auto w-full max-w-2xl">
        <figcaption className="mb-4 flex items-center gap-3 font-medium">
          <AudioLines aria-hidden="true" className="size-6 shrink-0" />
          <span className="min-w-0 break-words">Field notes from the print room</span>
        </figcaption>
        <div className="block w-full min-w-0">
          <div className="flex h-14 items-center gap-3 rounded-full bg-muted px-5 text-sm tabular-nums">
            <Play className="size-4 shrink-0 fill-current" />
            <span className="shrink-0">0:37 / 2:28</span>
            <span className="h-1 flex-1 rounded-full bg-muted-foreground/30">
              <span className="block h-full w-1/4 rounded-full bg-foreground" />
            </span>
            <Volume2 className="size-5 shrink-0" />
          </div>
          <span hidden className="underline">
            Listen to Field notes from the print room
          </span>
        </div>
        <div className="group mt-5 border-t border-border pt-4 text-sm">
          <div className="flex cursor-pointer list-none items-center justify-between gap-3 font-medium focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring [&::-webkit-details-marker]:hidden">
            Transcript
            <ChevronDown aria-hidden="true" className="size-4 group-open:rotate-180 rotate-180" />
          </div>
          <p className="mt-3 leading-6 break-words whitespace-pre-wrap text-muted-foreground">
            [Press running] Mira: We print the first sheet by hand and check the margins before
            starting the full run.
          </p>
        </div>
      </figure>
    </div>
  )
}
